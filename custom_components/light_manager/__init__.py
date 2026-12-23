"""Light Manager: local, admin-managed lighting programs and Lovelace card."""
from __future__ import annotations

import asyncio
from copy import deepcopy
from datetime import datetime, timedelta, timezone
import logging
from pathlib import Path
from zoneinfo import ZoneInfo

try:
    import probatio as vol
except ImportError:  # HA versions before the schema-library migration.
    import voluptuous as vol

from homeassistant.components import frontend, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED, Platform
from homeassistant.core import callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import area_registry as ar, device_registry as dr
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_state_change_event, async_track_time_interval
from homeassistant.helpers.service import async_register_admin_service
from homeassistant.helpers.storage import Store
from homeassistant.auth.permissions.const import POLICY_READ, POLICY_CONTROL
from .family_access import allows, require, register
from . import vacation_client
from homeassistant.helpers.sun import get_astral_event_date

from .engine import Engine, validate, restrict_scene_config, scene_matches
from .alarm_schedule import async_alarm_schedule

DOMAIN = 'light_manager'
VERSION = '1.9.1'
PLATFORMS = [Platform.SENSOR, Platform.BINARY_SENSOR, Platform.BUTTON]
SIGNAL = DOMAIN + '_update'
_LOGGER = logging.getLogger(__name__)


def utcnow():
    return datetime.now(timezone.utc)


async def async_setup(hass, config):
    await hass.http.async_register_static_paths([StaticPathConfig(
        '/light-manager',
        str(Path(__file__).parent / 'frontend'), False)])
    frontend.add_extra_js_url(hass, '/light-manager/light-manager-card.js?v=' + VERSION)
    for command in (ws_get, ws_save, ws_timer, ws_adhoc):
        websocket_api.async_register_command(hass, command)

    async def vacation(call):
        await vacation_client.set_via_service(hass, call)
    hass.services.async_register(DOMAIN, 'set_vacation', vacation,
                                 vol.Schema({vol.Required('enabled'): bool}))
    # Native HA actions and entity buttons share the same authorization/dispatch path.
    def timer_service(operation):
        async def handler(call):
            manager = hass.data.get(DOMAIN)
            if manager is None:
                raise ServiceValidationError('Light Manager nicht verfügbar.')
            await manager.timer_from_context(call.data['program_id'], operation, call.context)
        return handler
    for operation in ('start', 'stop'):
        hass.services.async_register(DOMAIN, operation + '_timer', timer_service(operation),
                                     vol.Schema({vol.Required('program_id'): str}))
    return True


async def async_setup_entry(hass, entry):
    await register(hass, DOMAIN, ('view','manage'), lambda user: {'view':bool(user.is_admin),'manage':bool(user.is_admin)}, entry=entry)
    m = Manager(hass)
    await m.load()
    hass.data[DOMAIN] = m
    entry.runtime_data = m
    await vacation_client.register(hass, DOMAIN, m.legacy_vacation, lambda:hass.async_create_task(m.pulse()), entry=entry)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    m.unsubs.append(async_track_time_interval(hass, m.pulse, timedelta(seconds=5)))
    @callback
    def changed(event):
        ident = event.data.get('entity_id', '')
        if ident in m.watched and not m.queued:
            m.queued = True
            hass.async_create_task(m.pulse())
    m.state_callback = changed
    m.update_watched()
    if hass.is_running:
        await m.pulse()
    else:
        m.unsubs.append(hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, m.pulse))
    return True


async def async_unload_entry(hass, entry):
    m = entry.runtime_data
    async with m.lock:
        m.stopped = True
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        async with m.lock:
            m.stopped = False
        return False
    async with m.lock:
        for unsub in m.unsubs: unsub()
        if m.state_unsub: m.state_unsub()
        m.timer_entity_syncs.clear()
        await m.persist()
    hass.data.pop(DOMAIN, None)
    return True


class Manager:
    def __init__(self, hass):
        self.hass = hass; self.engine = Engine(tz=hass.config.time_zone)
        self.store = Store(hass, 1, DOMAIN)
        self.revision = 0; self.lock = asyncio.Lock(); self.unsubs = []
        self.daily_history = []
        self.history = []; self.errors = {}
        self.state_unsub = None; self.state_callback = None; self.watched = set()
        self.queued = False; self.stopped = False; self._saved = None
        self.timer_entity_syncs = []

    async def load(self):
        data = await self.store.async_load()
        if data:
            legacy = data['config'].get('schema') in (1, 2, 3)
            if legacy:
                await Store(self.hass, 1, DOMAIN + '_pre_030').async_save(deepcopy(data))
            cleaned, removed, disabled = restrict_scene_config(data['config']) if not legacy else (data['config'], 0, 0)
            restricted = bool(removed or disabled)
            if restricted:
                await Store(self.hass, 1, DOMAIN + '_pre_040').async_save(deepcopy(data))
            migrated = self.migrate_areas(cleaned) if not legacy else False
            if migrated:
                await Store(self.hass, 1, DOMAIN + '_pre_042').async_save(deepcopy(data))
            self.engine = Engine(cleaned, data.get('runtime'), self.hass.config.time_zone)
            self.revision = data.get('revision', 0)
            self.history = data.get('history', [])[-60:]
            self.daily_history = data.get('daily_history', [])
            self.prune_daily_history()
            if legacy or restricted or migrated:
                self.revision += 1
                if legacy:
                    self.log('Migration 0.3.0: Konfiguration und Laufzeit für Hue-Szenen übernommen.')
                if restricted:
                    self.log(f'Migration 0.4.0: {removed} unpassende Szenenverknüpfungen entfernt, {disabled} Schaltaktionen deaktiviert. Bitte Szenen neu wählen.')
                if migrated:
                    self.log('Bereichsumstellung: Eindeutige Ziele übernommen, übrige Zuordnungen als einzelne Lampen erhalten. Leere Altziele bitte prüfen.')
                await self.persist()
        self.update_watched()

    def legacy_vacation(self):
        return {'enabled':self.engine.config['vacation'],'started':None,'periods':[]}

    def vacation_snapshot(self):
        return vacation_client.snapshot(self.hass,self.legacy_vacation(),DOMAIN)

    def update_watched(self):
        watched = set()
        for p in self.engine.config['programs']:
            for a in p['actions']:
                watched.update(a.get('sensors', []))
                if a.get('lux_entity'): watched.add(a['lux_entity'])
        self.watched = watched
        if self.state_callback:
            if self.state_unsub: self.state_unsub()
            self.state_unsub = async_track_state_change_event(self.hass, list(watched), self.state_callback)

    def area_catalog(self):
        areas = {area.id: area.name for area in ar.async_get(self.hass).async_list_areas()}
        devices = dr.async_get(self.hass)
        mapping = {}
        for entry in getattr(er.async_get(self.hass), 'entities', {}).values():
            if not entry.entity_id.startswith(('light.', 'switch.')):
                continue
            device = devices.async_get(entry.device_id) if entry.device_id else None
            area = entry.area_id or (device.area_id if device else None)
            if area in areas:
                mapping[entry.entity_id] = area
        return areas, mapping

    def migrate_areas(self, config):
        areas, mapping = self.area_catalog()
        by_area = {area: {l['id'] for l in config['lamps'] if mapping.get(l['entity']) == area} for area in areas}
        replacements = {}
        for section in ('rooms', 'zones'):
            for item in config[section]:
                members = {l['id'] for l in config['lamps'] if item['id'] in l[section]}
                exact = [area for area, ids in by_area.items() if members and ids == members]
                if exact:
                    replacements[item['id']] = ['area:' + exact[0]]
                elif members:
                    replacements[item['id']] = sorted(members)
        changed = False
        for program in config['programs']:
            for action in ([program] if 'targets' in program else []) + program['actions']:
                targets = list(dict.fromkeys(t for old in action['targets'] for t in replacements.get(old, [old])))
                if targets != action['targets']:
                    changed = True
                    action['targets'] = targets
        return changed

    def states(self):
        states = {s.entity_id: {'state': s.state, 'attributes': dict(s.attributes)} for s in self.hass.states.async_all()}
        _, area_map = self.area_catalog()
        for entity, area in area_map.items():
            states.setdefault(entity, {'state': 'unavailable', 'attributes': {}})['area'] = area
        # Read already-loaded Hue topology. No requests to a bridge are made here.
        entries_api = getattr(self.hass, 'config_entries', None)
        if entries_api is None or not hasattr(entries_api, 'async_entries'):
            return states
        registry = er.async_get(self.hass)
        bridges = [getattr(entry, 'runtime_data', None) for entry in entries_api.async_entries('hue')]
        for lamp in self.engine.config['lamps']:
            record = registry.async_get(lamp['entity'])
            uid = getattr(record, 'unique_id', None)
            if not uid or getattr(record, 'platform', None) != 'hue' or lamp['entity'] not in states:
                continue
            for bridge in bridges:
                api = getattr(bridge, 'api', None)
                controller = getattr(getattr(api, 'groups', None), 'grouped_light', None)
                if controller is None or not hasattr(controller, 'get_lights'):
                    continue
                try:
                    lights = controller.get_lights(uid)
                    members = [registry.async_get_entity_id('light', 'hue', light.id) for light in lights]
                except (AttributeError, KeyError, TypeError):
                    continue
                if lights and all(member and member in states for member in members):
                    states[lamp['entity']]['attributes']['entity_id'] = list(dict.fromkeys(members))
                    states[lamp['entity']]['attributes']['is_hue_group'] = True
                    break
        return states

    def solar(self, event, day):
        return get_astral_event_date(self.hass, event, day)

    def prune_daily_history(self):
        zone = ZoneInfo(self.hass.config.time_zone)
        today = utcnow().astimezone(zone).date()
        self.daily_history = [
            row for row in self.daily_history
            if datetime.fromisoformat(row['time']).astimezone(zone).date() == today
        ]

    async def persist(self):
        self.prune_daily_history()
        data = {'config': self.engine.config, 'runtime': self.engine.rt,
                'revision': self.revision, 'history': self.history[-60:],
                'daily_history': deepcopy(self.daily_history)}
        if data != self._saved:
            await self.store.async_save(data); self._saved = deepcopy(data)

    def log(self, message, error=False, command=None):
        self.history.append({'time': utcnow().isoformat(), 'message': message, 'error': error})
        self.history = self.history[-60:]
        if command is not None:
            self.prune_daily_history()
            self.daily_history.append({
                'time': self.history[-1]['time'], 'message': message, 'error': error,
                'entities': list(command['entities']), 'action': deepcopy(command['action'])
            })
        if error: _LOGGER.warning('%s', message)

    def catalog(self):
        entries = []
        registry = er.async_get(self.hass)
        for entity, value in self.states().items():
            domain = entity.split('.')[0]; attrs = value['attributes']
            if domain not in ('light', 'switch', 'binary_sensor', 'sensor', 'scene'): continue
            if domain in ('light', 'switch') and self.hass.states.get(entity) is None: continue
            if domain == 'scene' and getattr(registry.async_get(entity), 'platform', None) != 'hue': continue
            if domain == 'binary_sensor' and attrs.get('device_class') not in ('motion', 'occupancy', 'presence', 'opening', 'door', 'window', 'garage_door', None): continue
            entries.append({'entity': entity, 'name': attrs.get('friendly_name', entity), 'state': value['state'], 'attributes': attrs})
        return sorted(entries, key=lambda x: x['entity'])

    def validate_live(self, config):
        e = Engine(config, tz=self.hass.config.time_zone)
        hue_scenes = {x['entity'] for x in self.catalog() if x['entity'].startswith('scene.')}
        for program in config['programs']:
            for action in program['actions']:
                if action['enabled'] and action['mode'] == 'scene' and action['scene'] not in hue_scenes:
                    raise ValueError('Hue-Szene nicht verfügbar.')
            if program.get('once_date') and not any(p['id'] == program['id'] for p in self.engine.config['programs']):
                now = utcnow().astimezone(self.engine.zone)
                if program['once_date'] != str(now.date()) or any(e.due(a, now.date(), None) <= now for a in program['actions']):
                    raise ValueError('Einmalige Schaltung bitte für heute in der Zukunft anlegen.')
        states = self.states()
        for program in config['programs']:
            for action in program['actions']:
                if action['enabled'] and action['mode'] == 'scene':
                    selected = e.target_lamps(action['targets'], states)
                    if not selected or not all(scene_matches(lamp['entity'], action['scene']) for lamp in config['lamps'] if lamp['id'] in selected):
                        raise ValueError('Hue-Szene passt nicht zur Auswahl.')
        for lamp in config['lamps']:
            if lamp.get('is_group') and not lamp.get('members') and not states.get(lamp['entity'], {}).get('attributes', {}).get('entity_id'):
                continue
            e.leaves(lamp['id'], states)

    def snapshot(self):
        now = utcnow(); local = now.astimezone(self.engine.zone)
        sun = {event: (t.isoformat() if (t := self.solar(event, local.date())) else None)
               for event in ('sunrise', 'sunset')}
        calculated = {}
        for program in self.engine.config['programs']:
            if program['kind'] != 'time':
                continue
            for action in program['actions']:
                due = self.engine.due(action, local.date(), self.solar)
                if due is not None:
                    calculated[action['id']] = due.isoformat()
        areas, lamp_areas = self.area_catalog()
        # Status refresh is read-only: GET must not advance timers or claim actions.
        return {'version': VERSION, 'schema': 4, 'revision': self.revision, 'config': deepcopy(self.engine.config),
                'catalog': self.catalog(), 'areas': [{'id': 'area:' + ident, 'name': name} for ident, name in areas.items()],
                'lamp_areas': {entity: 'area:' + area for entity, area in lamp_areas.items()},
                'completed_once': [ident for ident, done in self.engine.rt['once_done'].items() if done['date'] == str(local.date()) and done.get('complete')], 'status': deepcopy(self.engine.status), 'rules': deepcopy(self.engine.rules),
                'daily_history': [deepcopy(row) for row in self.daily_history
                                  if datetime.fromisoformat(row['time']).astimezone(ZoneInfo(self.hass.config.time_zone)).date() == local.date()],
                'warnings': self.engine.warnings + list(self.errors.values()), 'history': list(reversed(self.history)),
                'planned': self.engine.upcoming(now, self.solar), 'calculated': calculated, 'sun': sun, 'today': str(local.date()),
                'timers': {ident: {'ends_at': slot['ends_at']} for ident, slot in self.engine.rt.get('timers', {}).items()},
                'timezone': self.hass.config.time_zone,'vacation':vacation_client.status(self.hass,self.legacy_vacation(),DOMAIN)}

    def drop_removed_targets_from_finished_once(self, config):
        if not isinstance(config, dict) or not isinstance(config.get('lamps'), list):
            return config
        lamps = config['lamps']
        if not all(isinstance(lamp, dict) and isinstance(lamp.get('id'), str) for lamp in lamps):
            return config
        removed = {lamp['id'] for lamp in self.engine.config['lamps']} - {lamp['id'] for lamp in lamps}
        if not removed or not isinstance(config.get('programs'), list):
            return config
        config = deepcopy(config)
        today = str(utcnow().astimezone(self.engine.zone).date())
        done = self.engine.rt['once_done']
        finished = {
            p['id']: p for p in self.engine.config['programs']
            if p.get('once_date') and (p['once_date'] < today or all(
                done.get(a['id'], {}).get('complete') and done[a['id']]['date'] == p['once_date']
                for a in p['actions']
            ))
        }
        for program in config['programs'][:]:
            if not isinstance(program, dict) or not isinstance(program.get('id'), str):
                continue
            old = finished.get(program['id'])
            if old is None or program != old:
                continue
            if 'targets' in program:
                program['targets'] = [target for target in program['targets'] if target not in removed]
            for action in program['actions'][:]:
                action['targets'] = [target for target in action['targets'] if target not in removed]
                if not action['targets']:
                    program['actions'].remove(action)
            if not program['actions']:
                config['programs'].remove(program)
        return config

    async def save(self, config, revision):
        async with self.lock:
            if self.stopped:
                raise ValueError('Light Manager nicht verfügbar.')
            if revision != self.revision:
                raise ValueError('Die Konfiguration wurde zwischenzeitlich geändert. Bitte neu laden; deine Eingaben bleiben erhalten.')
            checked = validate(self.drop_removed_targets_from_finished_once(config))
            checked['vacation']=self.vacation_snapshot()['enabled']
            running = self.engine.rt.get('timers', {})
            retained = {p['id']: p for p in checked['programs'] if p['kind'] == 'timer'}
            previous_timers = {p['id']: p for p in self.engine.config['programs'] if p['kind'] == 'timer'}
            if any(retained.get(ident) != previous_timers.get(ident) for ident in running):
                raise ValueError('Laufende Timer zuerst stoppen.')
            self.engine.validate_reschedules(checked, utcnow(), self.solar)
            self.validate_live(checked)
            previous, previous_revision = deepcopy(self.engine), self.revision
            self.engine.replace(checked); self.revision += 1
            try:
                await self.persist()
            except Exception:
                self.engine, self.revision = previous, previous_revision
                raise
            self.update_watched()
            # Native entity discovery must follow the committed configuration, never a draft.
            for sync in self.timer_entity_syncs:
                try:
                    await sync()
                except Exception:
                    _LOGGER.exception('Light Manager: Timer-Entitäten konnten nicht aktualisiert werden')
            await self.evaluate()

    def service_data(self, a, state):
        attrs = state.get('attributes', {})
        data = {'transition': 0}  # Explicitly override HA light-profile and device defaults.
        if a['mode'] == 'off': return data
        modes = attrs.get('supported_color_modes') or []
        if a.get('brightness') is not None:
            if not set(modes) - {'onoff', 'unknown'}:
                raise ValueError('Die Lampe unterstützt keine Helligkeitssteuerung.')
            data['brightness_pct'] = a['brightness']
        if a.get('kelvin') is not None:
            if 'color_temp' not in modes: raise ValueError('Die Lampe unterstützt keine Farbtemperatur.')
            low = attrs.get('min_color_temp_kelvin', 1000); high = attrs.get('max_color_temp_kelvin', 10000)
            if not low <= a['kelvin'] <= high: raise ValueError(f'Farbtemperatur außerhalb des Bereichs {low}–{high} K.')
            data['color_temp_kelvin'] = a['kelvin']
        if a.get('rgb') is not None:
            if not set(modes) & {'hs', 'xy', 'rgb', 'rgbw', 'rgbww'}:
                raise ValueError('Die Lampe unterstützt keine Farben.')
            data['rgb_color'] = a['rgb']
        return data

    async def execute(self, command, states):
        if command['action']['mode'] == 'scene':
            scene = command['action']['scene']
            if scene not in states or states[scene].get('state') == 'unavailable':
                raise ValueError('Hue-Szene nicht verfügbar.')
            await self.hass.services.async_call('scene', 'turn_on', {'entity_id': scene, 'transition': 0}, blocking=True)
            return
        targets = [command['service_entity']] if 'service_entity' in command else command['entities']
        for e in targets:
            if states.get(e, {}).get('state') in (None, 'unknown', 'unavailable'):
                raise ValueError(f'{e}: Lampe nicht verfügbar.')
        e = targets[0]; a = command['action']
        domain = e.split('.', 1)[0]
        data = {'entity_id': e, **({} if domain == 'switch' else self.service_data(a, states[e]))}
        await self.hass.services.async_call(domain, 'turn_off' if a['mode'] == 'off' else 'turn_on', data, blocking=True)

    def adhoc_timer_scope(self, states):
        """Reserve every saved timer target, plus the fixed targets of running timers."""
        reserved = set()
        for slot in self.engine.rt.get('timers', {}).values():
            reserved.update(slot['entities'])
            reserved.update(slot.get('permission_entities', []))
        for program in self.engine.config['programs']:
            if program['kind'] != 'timer':
                continue
            selected = self.engine.target_lamps(program['targets'], states)
            for lamp in self.engine.config['lamps']:
                if lamp['id'] not in selected:
                    continue
                reserved.add(lamp['entity'])
                try:
                    reserved.update(self.engine.leaves(lamp['id'], states))
                except ValueError:
                    # An unresolved timer group may overlap any device. Fail closed
                    # until its membership is known rather than bypass its reservation.
                    return None
        return reserved

    def adhoc_targets(self, user, states=None):
        """Read-only discovery of configured devices, including their actual members."""
        if states is None:
            states = self.states()
        can = user.permissions.check_entity
        reserved = self.adhoc_timer_scope(states)
        result = []
        scenes = [e for e, value in states.items()
                  if e.startswith('scene.') and value.get('state') != 'unavailable'
                  and getattr(er.async_get(self.hass).async_get(e), 'platform', None) == 'hue'
                  and can(e, POLICY_READ) and can(e, POLICY_CONTROL)]
        for lamp in self.engine.config['lamps']:
            entity = lamp['entity']
            try:
                leaves = self.engine.leaves(lamp['id'], states)
            except ValueError:
                # Unknown group membership cannot be safely authorized.
                continue
            scope = leaves | {entity}
            if not all(can(e, POLICY_READ) for e in scope):
                continue
            lights = [states.get(e, {}).get('attributes', {}) for e in leaves if e.startswith('light.')]
            modes = [set(attrs.get('supported_color_modes') or []) for attrs in lights]
            brightness = bool(modes) and all(mode - {'onoff', 'unknown'} for mode in modes)
            color = bool(modes) and all(mode & {'hs', 'xy', 'rgb', 'rgbw', 'rgbww'} for mode in modes)
            white = None
            if modes and all('color_temp' in mode for mode in modes):
                low = max([1000] + [attrs.get('min_color_temp_kelvin') or 2000 for attrs in lights])
                high = min([10000] + [attrs.get('max_color_temp_kelvin') or 6500 for attrs in lights])
                if low <= high:
                    white = [int(low), int(high)]
            result.append({'id': lamp['id'], 'entity': entity, 'name': lamp['name'],
                           'state': states.get(entity, {}).get('state', 'unavailable'),
                           'available': all(states.get(e, {}).get('state') in ('on', 'off') for e in scope),
                           'control': all(can(e, POLICY_CONTROL) for e in scope),
                           'timer_locked': reserved is None or bool(scope & reserved),
                           'brightness': brightness, 'white': white, 'color': color,
                           'scenes': sorted(e for e in scenes if scene_matches(entity, e))})
        return result

    def snapshot_for_user(self, user, *, manage):
        return {**self.snapshot(), 'permissions': {'view': True, 'manage': manage},
                'adhoc': self.adhoc_targets(user)}

    async def adhoc(self, ident, action, user):
        """Execute exactly one manual instruction, without creating a program or timer."""
        async with self.lock:
            if self.stopped:
                raise ValueError('Light Manager nicht verfügbar.')
            states = self.states()
            target = next((t for t in self.adhoc_targets(user, states) if t['id'] == ident), None)
            if not target or not target['control']:
                raise PermissionError('Keine HA-Bedienberechtigung für diese Lampe.')
            if target['timer_locked']:
                raise ValueError('Lampe ist durch einen Timer für Ad-hoc-Schaltungen gesperrt.')
            if not target['available']:
                raise ValueError('Lampe nicht verfügbar.')
            mode = action.get('mode')
            if mode not in ('on', 'off', 'scene') or set(action) - {'mode', 'brightness', 'kelvin', 'rgb', 'scene'}:
                raise ValueError('Ungültige Lichtaktion.')
            if mode == 'off' and set(action) != {'mode'}:
                raise ValueError('Ungültige Lichtaktion.')
            if mode == 'scene':
                if set(action) != {'mode', 'scene'} or action.get('scene') not in target['scenes']:
                    raise ValueError('Hue-Szene nicht verfügbar oder nicht zulässig.')
            elif mode == 'on':
                if 'scene' in action or ('kelvin' in action and 'rgb' in action):
                    raise ValueError('Ungültige Lichtaktion.')
                if 'brightness' in action and (not target['brightness'] or type(action['brightness']) is not int or not 1 <= action['brightness'] <= 100):
                    raise ValueError('Ungültige Helligkeit.')
                if 'kelvin' in action and (not target['white'] or type(action['kelvin']) is not int or not target['white'][0] <= action['kelvin'] <= target['white'][1]):
                    raise ValueError('Ungültige Farbtemperatur.')
                if 'rgb' in action and (not target['color'] or not isinstance(action['rgb'], list) or len(action['rgb']) != 3 or not all(type(v) is int and 0 <= v <= 255 for v in action['rgb'])):
                    raise ValueError('Ungültige Farbe.')
            entities = self.engine.leaves(ident, states)
            commands = self.timer_commands(action, entities)
            if mode == 'off' and states[target['entity']]['attributes'].get('is_hue_group'):
                commands = [{'action': {'mode': 'off'}, 'entities': sorted(entities), 'service_entity': target['entity']}]
            # Preflight all parameters before sending any command.
            if mode == 'on':
                for e in entities:
                    if e.startswith('light.'):
                        self.service_data(action, states[e])
            failures = []
            for cmd in commands:
                try:
                    async with asyncio.timeout(15):
                        await self.execute(cmd, self.states())
                except Exception as err:
                    failures.append(f'{", ".join(cmd["entities"])}: {err}')
                    self.log(failures[-1], error=True, command=cmd)
                else:
                    self.log(f'{", ".join(cmd["entities"])} → {mode}', command=cmd)
            await self.persist()
            async_dispatcher_send(self.hass, SIGNAL)
            if failures:
                raise ValueError('; '.join(failures))

    def timer_commands(self, action, entities):
        if action['mode'] == 'scene':
            return [{'action': deepcopy(action), 'entities': sorted(entities)}]
        return [{'action': deepcopy(action), 'entities': [e]} for e in sorted(entities)]

    async def dispatch_timer(self, commands):
        """One attempt per command, just like scheduled failures; never retry a disconnected lamp."""
        for cmd in commands:
            try:
                async with asyncio.timeout(15):
                    await self.execute(cmd, self.states())
            except Exception as err:
                self.log(f'{", ".join(cmd["entities"])}: {err}', error=True, command=cmd)
            else:
                self.log(f'{", ".join(cmd["entities"])} → {cmd["action"]["mode"]}', command=cmd)
        await self.persist()

    async def timer_from_context(self, ident, operation, context):
        """Resolve the actual HA caller; only internal calls without a user are trusted."""
        try:
            if context is None:
                raise PermissionError('Kein gültiger Home-Assistant-Aufruf.')
            if context.user_id is None:
                # HA's internal scheduled automations run the configured program just
                # like the integration's own schedules. Do not impersonate an admin.
                await self.timer(ident, operation, None, trusted_automation=True)
            else:
                user = await self.hass.auth.async_get_user(context.user_id)
                if user is None:
                    raise PermissionError('Home-Assistant-Benutzer nicht verfügbar.')
                require(self.hass, user, DOMAIN, 'manage', user.is_admin)
                await self.timer(ident, operation, user)
        except (ValueError, PermissionError) as err:
            raise ServiceValidationError(str(err)) from err

    async def timer(self, ident, operation, user, *, trusted_automation=False):
        async with self.lock:
            if self.stopped:
                raise ValueError('Light Manager nicht verfügbar.')
            if operation not in ('start', 'stop'):
                raise ValueError('Ungültige Timeraktion.')
            if user is None and not trusted_automation:
                raise PermissionError('Kein gültiger Home-Assistant-Aufruf.')
            running = self.engine.rt.setdefault('timers', {})
            if operation == 'stop':
                slot = running.get(ident)
                if slot is None:
                    raise ValueError('Timer läuft nicht.')
                if not trusted_automation:
                    self.check_timer_permissions(user, slot['permission_entities'])
                await self.finish_timer(ident)
            else:
                p = next((p for p in self.engine.config['programs'] if p['id'] == ident and p['kind'] == 'timer'), None)
                if p is None or not p['enabled'] or not p['actions'][0]['enabled']:
                    raise ValueError('Timer nicht verfügbar.')
                if ident in running:
                    raise ValueError('Timer läuft bereits.')
                states = self.states()
                a = p['actions'][0]
                selected = self.engine.target_lamps(p['targets'], states)
                lamps = [l['entity'] for l in self.engine.config['lamps'] if l['id'] in selected]
                entities = self.engine.expand(p['targets'], states)
                if not entities:
                    raise ValueError('Keine Lampen zugeordnet.')
                if any(entities.intersection(slot['entities']) for slot in running.values()):
                    raise ValueError('Für diese Lampen läuft bereits ein Timer.')
                if a['mode'] == 'scene' and not all(scene_matches(e, a['scene']) for e in lamps):
                    raise ValueError('Hue-Szene passt nicht zur Auswahl.')
                if a['mode'] == 'scene' and a['scene'] not in {x['entity'] for x in self.catalog()}:
                    raise ValueError('Hue-Szene nicht verfügbar.')
                permission_entities = set(lamps) | entities
                if not trusted_automation:
                    self.check_timer_permissions(user, permission_entities | ({a['scene']} if a['mode'] == 'scene' else set()))
                slot = {'ends_at': (utcnow() + timedelta(minutes=p['duration_minutes'])).isoformat(),
                        'entities': sorted(entities), 'permission_entities': sorted(permission_entities)}
                # Persist the fixed scope and deadline before issuing any start command.
                running[ident] = slot
                try:
                    await self.persist()
                except Exception:
                    del running[ident]
                    raise
                await self.dispatch_timer(self.timer_commands(a, entities))
            async_dispatcher_send(self.hass, SIGNAL)

    @staticmethod
    def check_timer_permissions(user, entities):
        if not all(user.permissions.check_entity(e, POLICY_CONTROL) for e in entities):
            raise PermissionError('Keine HA-Bedienberechtigung für diese Lampe.')

    async def finish_timer(self, ident):
        running = self.engine.rt['timers']
        slot = running.pop(ident)
        try:
            # Claim completion before service calls. Restart must never replay it.
            await self.persist()
        except Exception:
            running[ident] = slot
            raise
        await self.dispatch_timer(self.timer_commands({'mode': 'off'}, slot['entities']))

    async def expire_timers(self):
        for ident, slot in list(self.engine.rt.get('timers', {}).items()):
            if datetime.fromisoformat(slot['ends_at']) <= utcnow():
                await self.finish_timer(ident)

    async def evaluate(self):
        self.engine.config['vacation']=self.vacation_snapshot()['enabled']
        now = utcnow(); states = self.states()
        commands = self.engine.plan(now, states, self.solar)
        relevant = {signature_key(c) for c in commands}
        self.errors = {k: v for k, v in self.errors.items() if k in relevant}
        await self.persist()
        for c in commands:
            current = self.states()
            if any(current.get(e) != states.get(e) for e in self.watched):
                break  # A queued sensor event must arbitrate again before another device command.
            key = signature_key(c)
            failed = self.engine.rt.setdefault('failed_commands', {})
            pending = [e for e in c['entities'] if failed.get(e) != c['key']]
            if not pending: continue
            if len(pending) != len(c['entities']):
                c = {**c, 'entities': pending}
                c.pop('service_entity', None)
                key = signature_key(c)
            self.engine.claim(c, states)
            await self.persist()
            try:
                async with asyncio.timeout(15): await self.execute(c, states)
            except Exception as err:
                message = f'{", ".join(c["entities"])}: {err}'
                self.log(message, error=True, command=c)
                self.errors[key] = message
                for entity in c['entities']: failed[entity] = c['key']
            else:
                self.engine.success(c); self.errors.pop(key, None)
                for entity in c['entities']: failed.pop(entity, None)
                self.log(f'{", ".join(c["entities"])} → {c["action"]["mode"]}', command=c)
        await self.persist()
        await self.expire_timers()
        async_dispatcher_send(self.hass, SIGNAL)

    async def pulse(self, _event=None):
        self.queued = False
        if self.stopped: return
        async with self.lock:
            if self.stopped: return
            try: await self.evaluate()
            except Exception:
                _LOGGER.exception('Light Manager: Auswertung fehlgeschlagen')


def signature_key(c):
    return c['key'] + ':' + ','.join(c['entities'])


@websocket_api.websocket_command({vol.Required('type'): DOMAIN + '/get',
                                 vol.Optional('include_alarms', default=False): bool})
@websocket_api.async_response
async def ws_get(hass, connection, msg):
    try:
        m = hass.data.get(DOMAIN)
        if not m: raise ValueError('Bitte zuerst die Integration Light Manager hinzufügen.')
        require(hass, connection.user, DOMAIN, 'view', connection.user.is_admin)
        snapshot = m.snapshot()
        for item in [*snapshot['config'].get('lamps',[]),*snapshot['config'].get('sensors',[])]:
            if not connection.user.is_admin and not connection.user.permissions.check_entity(item.get('entity',''),POLICY_READ):raise PermissionError('Keine HA-Leseberechtigung für die ausgewählten Geräte.')
        snapshot['permissions'] = {'view':True,'manage':allows(hass,connection.user,DOMAIN,'manage',connection.user.is_admin)}
        snapshot['adhoc'] = m.adhoc_targets(connection.user)
        if msg.get('include_alarms', False):
            snapshot['alarm_schedule'] = await async_alarm_schedule(
                hass, connection.user, now=utcnow(), zone=hass.config.time_zone)
        connection.send_result(msg['id'], snapshot)
    except (ValueError, PermissionError) as err: connection.send_error(msg['id'], 'light_manager_error', str(err))


@websocket_api.websocket_command({vol.Required('type'): DOMAIN + '/save',
                                 vol.Required('revision'): int, vol.Required('config'): dict})
@websocket_api.async_response
async def ws_save(hass, connection, msg):
    try:
        m = hass.data.get(DOMAIN)
        if not m: raise ValueError('Bitte zuerst die Integration Light Manager hinzufügen.')
        require(hass, connection.user, DOMAIN, 'manage', connection.user.is_admin)
        for lamp in msg['config'].get('lamps',[]):
            if not connection.user.permissions.check_entity(lamp.get('entity',''), POLICY_CONTROL):
                raise PermissionError('Keine HA-Bedienberechtigung für diese Lampe.')
        for sensor in msg['config'].get('sensors',[]):
            if not connection.user.permissions.check_entity(sensor.get('entity',''), POLICY_READ):
                raise PermissionError('Keine HA-Leseberechtigung für diesen Sensor.')
        await m.save(msg['config'], msg['revision'])
        connection.send_result(msg['id'], m.snapshot_for_user(connection.user, manage=True))
    except (ValueError, TypeError, KeyError, PermissionError) as err:
        connection.send_error(msg['id'], 'light_manager_error', str(err))

@websocket_api.websocket_command({vol.Required('type'): DOMAIN + '/timer',
                                 vol.Required('program'): str, vol.Required('operation'): vol.In(('start','stop'))})
@websocket_api.async_response
async def ws_timer(hass, connection, msg):
    try:
        m = hass.data.get(DOMAIN)
        if not m: raise ValueError('Bitte zuerst die Integration Light Manager hinzufügen.')
        require(hass, connection.user, DOMAIN, 'manage', connection.user.is_admin)
        if msg['operation'] not in ('start', 'stop'):
            raise ValueError('Ungültige Timeraktion.')
        await m.timer(msg['program'], msg['operation'], connection.user)
        connection.send_result(msg['id'], m.snapshot_for_user(connection.user, manage=True))
    except (ValueError, TypeError, KeyError, PermissionError) as err:
        connection.send_error(msg['id'], 'light_manager_error', str(err))


@websocket_api.websocket_command({vol.Required('type'): DOMAIN + '/adhoc',
                                 vol.Required('target'): str, vol.Required('action'): dict})
@websocket_api.async_response
async def ws_adhoc(hass, connection, msg):
    try:
        m = hass.data.get(DOMAIN)
        if not m:
            raise ValueError('Bitte zuerst die Integration Light Manager hinzufügen.')
        require(hass, connection.user, DOMAIN, 'manage', connection.user.is_admin)
        await m.adhoc(msg['target'], msg['action'], connection.user)
        # No config/profile save and no scheduler reevaluation from this action.
        connection.send_result(msg['id'], {'adhoc': m.adhoc_targets(connection.user)})
    except (ValueError, TypeError, KeyError, PermissionError) as err:
        connection.send_error(msg['id'], 'light_manager_error', str(err))

"""Common native timer entities. All execution remains in Manager."""
from __future__ import annotations

from datetime import datetime
import math

from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import async_get_current_platform

from . import DOMAIN, SIGNAL, utcnow

PREFIX = DOMAIN + '_timer:'
LABELS = {
    'start': ('Starten', 'Start'),
    'stop': ('Stoppen', 'Stop'),
    'active': ('Aktiv', 'Active'),
    'remaining': ('Restlaufzeit', 'Remaining time'),
}


class TimerEntity:
    """Mixin for the two buttons, status and countdown."""

    _attr_should_poll = False

    def __init__(self, manager, program_id, role):
        self.manager = manager
        self.program_id = program_id
        self.role = role
        self._attr_unique_id = PREFIX + program_id + ':' + role

    @property
    def program(self):
        return next((p for p in self.manager.engine.config['programs']
                     if p['kind'] == 'timer' and p['id'] == self.program_id), None)

    @property
    def slot(self):
        return self.manager.engine.rt.get('timers', {}).get(self.program_id)

    @property
    def name(self):
        program = self.program
        name = program['name'] if program else self.program_id
        english = not getattr(self.manager.hass.config, 'language', 'de').startswith('de')
        return f'Light Manager {name} – {LABELS[self.role][int(english)]}'

    @property
    def suggested_object_id(self):
        program = self.program
        name = program['name'] if program else self.program_id
        return f'{DOMAIN}_{name}_{self.role}'

    @property
    def available(self):
        return not self.manager.stopped and self.program is not None

    @property
    def extra_state_attributes(self):
        program = self.program
        return {'program_id': self.program_id,
                'duration_minutes': program['duration_minutes'] if program else None,
                'ends_at': self.slot['ends_at'] if self.slot else None}

    @property
    def remaining_seconds(self):
        return max(0, math.ceil((datetime.fromisoformat(self.slot['ends_at']) - utcnow()).total_seconds())) if self.slot else 0

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        self.async_on_remove(async_dispatcher_connect(self.hass, SIGNAL, self.async_write_ha_state))


async def setup_timer_entities(hass, entry, factory):
    """Reconcile the current platform with committed timer IDs.

    Use the immutable program ID, not its editable name, for registry identity.
    Remove only this config entry's obsolete timer entities, including disabled ones.
    Await entity additions to avoid racing a second save or removal.
    """
    manager = entry.runtime_data
    platform = async_get_current_platform()
    registry = er.async_get(hass)

    async def sync():
        desired = {}
        for program in manager.engine.config['programs']:
            if program['kind'] == 'timer':
                for entity in factory(manager, program['id']):
                    desired[entity.unique_id] = entity

        registered = {record.unique_id: record for record in list(registry.entities.values())
                      if record.config_entry_id == entry.entry_id and record.platform == DOMAIN
                      and record.entity_id.startswith(platform.domain + '.')
                      and record.unique_id.startswith(PREFIX)}
        for uid, record in registered.items():
            if uid not in desired:
                loaded = platform.entities.get(record.entity_id)
                if loaded is not None:
                    await loaded.async_remove(force_remove=True)
                registry.async_remove(record.entity_id)

        additions = []
        for uid, entity in desired.items():
            record = registered.get(uid)
            if record is None:
                additions.append(entity)
                continue
            # Keep HA's user overrides and entity_id, update only the original name.
            if record.original_name != entity.name:
                registry.async_update_entity(record.entity_id, original_name=entity.name)
            if record.disabled_by is None and record.entity_id not in platform.entities:
                additions.append(entity)
        if additions:
            await platform.async_add_entities(additions)

    await sync()
    manager.timer_entity_syncs.append(sync)

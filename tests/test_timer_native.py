"""HA-facing timer entities and actions. Explicit HA fakes; no physical devices."""
from copy import deepcopy
from datetime import timedelta
import importlib
import re
import types
from unittest import IsolatedAsyncioTestCase
from unittest.mock import AsyncMock, Mock, patch

import test_adapter
from test_adapter import adapter, module
from test_engine import fixture, program, action, lamp, state


class Entity:
    _context = None

    @property
    def unique_id(self):
        return self._attr_unique_id

    async def async_remove(self, *, force_remove=False):
        self.platform.entities.pop(self.entity_id)

    async def async_added_to_hass(self):
        pass


module('homeassistant.components.button', ButtonEntity=Entity)
module('homeassistant.components.binary_sensor', BinarySensorEntity=Entity)
module('homeassistant.components.sensor', SensorEntity=Entity,
       SensorDeviceClass=types.SimpleNamespace(DURATION='duration'))
# test_adapter previously installs explicit dispatcher fakes.
import sys
sys.modules['homeassistant.helpers.dispatcher'].async_dispatcher_connect=lambda *a:lambda:None
module('homeassistant.helpers.entity_platform',async_get_current_platform=lambda:None)

native=importlib.import_module('lm_adapter.timer_entities')
buttons=importlib.import_module('lm_adapter.button')
status=importlib.import_module('lm_adapter.binary_sensor')
sensors=importlib.import_module('lm_adapter.sensor')


class Registry:
    def __init__(self):
        self.entities={}

    def async_remove(self, ident):
        self.entities.pop(ident)

    def async_update_entity(self, ident, **changes):
        for key,value in changes.items():
            setattr(self.entities[ident],key,value)


class Platform:
    """Models registry identity, disabled entities, and loaded entity mapping."""
    def __init__(self, domain, registry, entry):
        self.domain=domain;self.registry=registry;self.entry=entry;self.entities={}

    async def async_add_entities(self, entities):
        for entity in entities:
            record=next((x for x in self.registry.entities.values()
                         if x.unique_id==entity.unique_id and x.platform==adapter.DOMAIN
                         and x.entity_id.startswith(self.domain+'.')),None)
            if record is None:
                base=self.domain+'.'+re.sub(r'[^a-z0-9_]+','_',entity.suggested_object_id.lower()).strip('_')
                ident=base;index=2
                while ident in self.registry.entities:
                    ident=base+'_'+str(index);index+=1
                record=types.SimpleNamespace(unique_id=entity.unique_id,entity_id=ident,
                    platform=adapter.DOMAIN,config_entry_id=self.entry.entry_id,
                    original_name=entity.name,name=None,disabled_by=None)
                self.registry.entities[ident]=record
            if record.disabled_by is None:
                assert record.entity_id not in self.entities
                entity.platform=self;entity.entity_id=record.entity_id
                self.entities[record.entity_id]=entity


class NativeTimerTests(IsolatedAsyncioTestCase):
    setUp = test_adapter.AdapterTests.setUp

    def cfg(self, ident='timer-a', duration=2, **extra):
        return fixture(program(ident,'timer',[action(ident+'-action')],targets=['l'],
                               duration_minutes=duration,**extra))

    def user(self, *, admin=True, control=True):
        return types.SimpleNamespace(is_admin=admin,is_active=True,permissions=types.SimpleNamespace(check_entity=lambda *a:control))

    async def test_native_action_registration_and_dispatch(self):
        await self.m.save(self.cfg(),0)
        self.hass.http=types.SimpleNamespace(async_register_static_paths=AsyncMock())
        self.hass.services.async_register=Mock()
        self.hass.auth=types.SimpleNamespace(async_get_user=AsyncMock(return_value=self.user()))
        await adapter.async_setup(self.hass,{})
        handlers={args[1]:args[2] for args,kwargs in self.hass.services.async_register.call_args_list}
        self.assertIn('start_timer',handlers);self.assertIn('stop_timer',handlers)
        ctx=types.SimpleNamespace(user_id='admin')
        call=types.SimpleNamespace(data={'program_id':'timer-a'},context=ctx)
        await handlers['start_timer'](call)
        self.assertIn('timer-a', self.m.snapshot()['timers'])
        self.assertEqual(self.hass.services.async_call.call_args.args[1],'turn_on')
        await handlers['stop_timer'](call)
        self.assertFalse(self.m.snapshot()['timers'])
        self.assertEqual(self.hass.services.async_call.call_args.args[1],'turn_off')

    async def test_automation_context_and_permission_revocation(self):
        await self.m.save(self.cfg(),0)
        user=self.user(admin=False)
        grants={'view':True,'manage':False}
        self.hass.data['family_access_manager']=types.SimpleNamespace(application_protocol=1,
            application_permissions=lambda *a:dict(grants))
        self.hass.auth=types.SimpleNamespace(async_get_user=AsyncMock(return_value=user))
        ctx=types.SimpleNamespace(user_id='kid')
        start=buttons.TimerButton(self.m,'timer-a','start')
        start._context=ctx
        with self.assertRaises(adapter.ServiceValidationError):await start.async_press()
        grants['manage']=True
        user.permissions.check_entity=lambda *a:False
        with self.assertRaises(adapter.ServiceValidationError):await start.async_press()
        self.hass.auth.async_get_user.return_value=None
        with self.assertRaises(adapter.ServiceValidationError):await start.async_press()
        with self.assertRaises(adapter.ServiceValidationError):await self.m.timer_from_context('timer-a','start',None)
        self.hass.services.async_call.assert_not_called()
        # A HA internal automation has an actual context, but no user_id.
        await self.m.timer_from_context('timer-a','start',types.SimpleNamespace(user_id=None))
        self.hass.services.async_call.assert_called_once()
        user.permissions.check_entity=lambda *a:True
        self.hass.auth.async_get_user.return_value=user
        grants['manage']=False
        with self.assertRaises(adapter.ServiceValidationError):
            await self.m.timer_from_context('timer-a','stop',ctx)
        self.assertIn('timer-a',self.m.snapshot()['timers'])
        await self.m.timer_from_context('timer-a','stop',types.SimpleNamespace(user_id=None))
        self.assertEqual(self.hass.services.async_call.call_count,2)

    async def test_native_countdown_and_button_availability(self):
        await self.m.save(self.cfg(),0)
        self.hass.auth=types.SimpleNamespace(async_get_user=AsyncMock(return_value=self.user()))
        start=buttons.TimerButton(self.m,'timer-a','start')
        stop=buttons.TimerButton(self.m,'timer-a','stop')
        remaining=sensors.TimerRemaining(self.m,'timer-a','remaining')
        active=status.TimerActive(self.m,'timer-a','active')
        start._context=stop._context=types.SimpleNamespace(user_id='admin')
        self.assertTrue(start.available);self.assertFalse(stop.available)
        self.assertFalse(active.is_on);self.assertEqual(remaining.native_value,0)
        with patch.object(native,'utcnow',lambda:self.now):
            await start.async_press()
            self.assertTrue(active.is_on);self.assertTrue(stop.available);self.assertFalse(start.available)
            self.assertEqual(remaining.native_value,120)
            self.assertEqual(remaining.extra_state_attributes['program_id'],'timer-a')
            self.now+=timedelta(seconds=30)
            self.assertEqual(remaining.native_value,90)
            await stop.async_press()
            self.assertFalse(active.is_on);self.assertEqual(remaining.native_value,0)
            await start.async_press()
            self.now+=timedelta(minutes=2)
            await self.m.evaluate()
            self.assertFalse(active.is_on);self.assertEqual(remaining.native_value,0)

    async def test_dynamic_entities_rename_copy_delete_and_disabled(self):
        registry=Registry()
        self.hass.registry=registry
        registry.async_get=lambda e:None
        entry=types.SimpleNamespace(entry_id='lm-entry', runtime_data=self.m)
        platforms={}
        for mod,domain in [(buttons,'button'),(status,'binary_sensor'),(sensors,'sensor')]:
            platform=platforms[domain]=Platform(domain,registry,entry)
            with patch.object(native,'async_get_current_platform',return_value=platform):
                await mod.async_setup_entry(self.hass,entry,lambda entities:None)
        self.assertFalse(registry.entities)
        cfg=self.cfg(name='Wohnzimmer')
        await self.m.save(cfg,0)
        self.assertEqual(len(registry.entities),4)
        ids=set(registry.entities)
        start=next(x for x in registry.entities.values() if x.unique_id.endswith(':start'))
        start.name='My custom label'
        cfg['programs'][0]['name']='Einschlaftimer'
        await self.m.save(cfg,1)
        self.assertEqual(set(registry.entities),ids)
        self.assertIn('Einschlaftimer',start.original_name)
        self.assertEqual(start.name,'My custom label')
        # A disabled registry entry must not be automatically resurrected.
        stop=next(x for x in registry.entities.values() if x.unique_id.endswith(':stop'))
        stop.disabled_by='user';platforms['button'].entities.pop(stop.entity_id)
        cfg['programs'][0]['duration_minutes']=3
        await self.m.save(cfg,2)
        self.assertNotIn(stop.entity_id,platforms['button'].entities)
        copied=deepcopy(cfg['programs'][0]);copied['id']='timer-b';copied['actions'][0]['id']='b-action'
        cfg['programs'].append(copied)
        await self.m.save(cfg,3)
        self.assertEqual(len(registry.entities),8)
        cfg['programs'].pop(0)
        await self.m.save(cfg,4)
        self.assertEqual(len(registry.entities),4)
        self.assertTrue(all('timer-b:' in x.unique_id for x in registry.entities.values()))
        self.assertFalse(ids.intersection(registry.entities))

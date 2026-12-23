"""Immediate actions use the production adapter without changing timer or schedule state."""
from copy import deepcopy
from unittest import IsolatedAsyncioTestCase
from unittest.mock import Mock
import types
import test_adapter
from test_adapter import adapter
from test_engine import fixture, lamp, state, program, action

class AdhocTests(IsolatedAsyncioTestCase):
    setUp = test_adapter.AdapterTests.setUp

    def setup_targets(self):
        c = fixture(program('evening','time',[action(time='20:00')]))
        c['lamps'].extend([lamp('plug','switch.plug'), lamp('group','light.group')])
        self.s['light.flur'] = state('off', supported_color_modes=['color_temp','rgb'], min_color_temp_kelvin=2200,max_color_temp_kelvin=6000)
        self.s['switch.plug'] = state('off')
        self.s['light.group'] = state('off',entity_id=['light.flur','light.child'])
        self.s['light.child'] = state('off', supported_color_modes=['color_temp'], min_color_temp_kelvin=2700,max_color_temp_kelvin=5500)
        self.s['scene.flur_abend'] = state('unknown')
        self.s['scene.other'] = state('unknown')
        self.m.engine.replace(c)
        self.grants={'view':True,'manage':True}
        self.denied=set()
        self.user=types.SimpleNamespace(is_admin=False,permissions=types.SimpleNamespace(check_entity=lambda e,p:(e,p) not in self.denied))
        self.hass.data['family_access_manager']=types.SimpleNamespace(application_protocol=1,application_permissions=lambda u,a:dict(self.grants))
        self.connection=types.SimpleNamespace(user=self.user,send_result=Mock(),send_error=Mock())

    async def call(self, target, action):
        self.connection.send_result.reset_mock();self.connection.send_error.reset_mock()
        msg=adapter.ws_adhoc.ws_schema({'id':1,'type':'light_manager/adhoc','target':target,'action':action})
        await adapter.ws_adhoc(self.hass,self.connection,msg)
        return self.connection.send_result.called

    async def test_capabilities_and_discovery_are_read_only(self):
        self.setup_targets()
        before=deepcopy(self.m.engine.rt)
        devices={d['id']:d for d in self.m.adhoc_targets(self.user)}
        self.assertEqual(devices['l']['white'],[2200,6000])
        self.assertEqual(devices['l']['scenes'],['scene.flur_abend'])
        self.assertTrue(devices['l']['color'])
        self.assertEqual(devices['group']['white'],[2700,5500])
        self.assertFalse(devices['group']['color'])
        self.assertFalse(devices['plug']['brightness'])
        self.denied.add(('light.child','read'))
        self.assertNotIn('group',{d['id'] for d in self.m.adhoc_targets(self.user)})
        self.assertEqual(self.m.engine.rt,before)
        self.hass.services.async_call.assert_not_called();self.m.store.async_save.assert_not_called()

    async def test_direct_on_off_switch_scene_without_program_or_timer_changes(self):
        self.setup_targets()
        config=deepcopy(self.m.engine.config);runtime=deepcopy(self.m.engine.rt)
        for target,cmd,expected in [
            ('l',{'mode':'on','brightness':42,'kelvin':3000},('light','turn_on',{'entity_id':'light.flur','transition':0,'brightness_pct':42,'color_temp_kelvin':3000})),
            ('l',{'mode':'off'},('light','turn_off',{'entity_id':'light.flur','transition':0})),
            ('plug',{'mode':'on'},('switch','turn_on',{'entity_id':'switch.plug'})),
            ('plug',{'mode':'off'},('switch','turn_off',{'entity_id':'switch.plug'})),
            ('l',{'mode':'scene','scene':'scene.flur_abend'},('scene','turn_on',{'entity_id':'scene.flur_abend','transition':0})),
            ('l',{'mode':'on','rgb':[255,10,0]},('light','turn_on',{'entity_id':'light.flur','transition':0,'rgb_color':[255,10,0]})),
        ]:
            self.assertTrue(await self.call(target,cmd))
            self.assertEqual(self.hass.services.async_call.call_args.args,expected)
        self.assertEqual(self.m.engine.config,config);self.assertEqual(self.m.engine.rt,runtime)
        self.assertEqual(self.m.revision,0)
        self.assertEqual(len(self.m.daily_history),6)

    async def test_group_scope_and_native_permissions(self):
        self.setup_targets()
        self.denied.add(('light.child','control'))
        self.assertFalse(await self.call('group',{'mode':'on'}))
        self.hass.services.async_call.assert_not_called()
        self.denied.clear()
        self.assertTrue(await self.call('group',{'mode':'on','brightness':50,'kelvin':3000}))
        self.assertEqual({c.args[2]['entity_id'] for c in self.hass.services.async_call.call_args_list},{'light.child','light.flur'})
        self.hass.services.async_call.reset_mock()
        self.denied.add(('scene.flur_abend','control'))
        self.assertFalse(await self.call('l',{'mode':'scene','scene':'scene.flur_abend'}))
        self.grants['manage']=False
        self.assertFalse(await self.call('l',{'mode':'off'}))
        self.hass.services.async_call.assert_not_called()

    async def test_invalid_missing_unavailable_never_switch(self):
        self.setup_targets()
        for target,act in [('missing',{'mode':'on'}),('plug',{'mode':'on','brightness':50}),('l',{'mode':'on','brightness':True}),('l',{'mode':'on','kelvin':8000}),('l',{'mode':'on','rgb':[256,0,0]}),('l',{'mode':'scene','scene':'scene.other'}),('group',{'mode':'on','rgb':[0,0,0]}),('l',{'mode':'off','extra':1})]:
            self.assertFalse(await self.call(target,act))
        self.s['light.flur']['state']='unavailable'
        self.assertFalse(await self.call('l',{'mode':'off'}))
        self.hass.services.async_call.assert_not_called()
        self.m.store.async_save.assert_not_called()

    async def test_failure_logged_and_not_retried(self):
        self.setup_targets()
        self.hass.services.async_call.side_effect=RuntimeError('Bridge offline')
        self.assertFalse(await self.call('l',{'mode':'off'}))
        self.assertEqual(self.hass.services.async_call.await_count,1)
        self.assertTrue(self.m.daily_history[-1]['error'])
        self.assertIn('Bridge offline',self.connection.send_error.call_args.args[-1])

    def assign_timer(self, targets, **extra):
        config=deepcopy(self.m.engine.config)
        config['programs']=[p for p in config['programs'] if p['kind']!='timer']
        config['programs'].append(program('reserved','timer',[action('start',brightness=None)],targets=targets,duration_minutes=10,**extra))
        self.m.engine.replace(config)

    def locked_targets(self):
        return {target['id'] for target in self.m.adhoc_targets(self.user) if target['timer_locked']}

    async def test_saved_timer_blocks_all_adhoc_actions_even_if_disabled(self):
        self.setup_targets()
        self.assign_timer(['l'],enabled=False)
        self.assertEqual(self.locked_targets(),{'l','group'})
        for target in ('l','group'):
            for cmd in ({'mode':'on'},{'mode':'off'},{'mode':'scene','scene':'scene.flur_abend'}):
                self.assertFalse(await self.call(target,cmd))
                self.assertIn('durch einen Timer',self.connection.send_error.call_args.args[-1])
        self.hass.services.async_call.assert_not_called()
        self.m.store.async_save.assert_not_called()
        self.assertTrue(await self.call('plug',{'mode':'on'}))
        config=deepcopy(self.m.engine.config)
        config['programs']=[p for p in config['programs'] if p['kind']!='timer']
        self.m.engine.replace(config)
        self.assertEqual(self.locked_targets(),set())
        self.assertTrue(await self.call('l',{'mode':'off'}))

    async def test_timer_group_reserves_individual_members_and_overlap(self):
        self.setup_targets()
        self.assign_timer(['group'])
        self.assertEqual(self.locked_targets(),{'group','l'})
        self.assertFalse(await self.call('l',{'mode':'on'}))
        self.hass.services.async_call.assert_not_called()
        await self.m.timer('reserved','start',self.user)
        self.assertEqual(self.locked_targets(),{'group','l'})
        await self.m.timer('reserved','stop',self.user)
        self.assertEqual(self.locked_targets(),{'group','l'})

    async def test_timer_area_and_running_scope_follow_membership(self):
        self.setup_targets()
        states=self.m.states()
        states['switch.plug']['area']='test'
        self.m.states=lambda:states
        self.assign_timer(['area:test'])
        self.assertEqual(self.locked_targets(),{'plug'})
        self.assertFalse(await self.call('plug',{'mode':'on'}))
        self.hass.services.async_call.assert_not_called()
        await self.m.timer('reserved','start',self.user)
        states['switch.plug']['area']='new'
        states['light.flur']['area']='test'
        self.assertEqual(self.locked_targets(),{'plug','l','group'})
        await self.m.timer('reserved','stop',self.user)
        self.assertEqual(self.locked_targets(),{'l','group'})
        self.assertTrue(await self.call('plug',{'mode':'on'}))

    async def test_unresolved_timer_group_fails_closed(self):
        self.setup_targets()
        config=deepcopy(self.m.engine.config)
        next(l for l in config['lamps'] if l['id']=='group')['is_group']=True
        self.m.engine.replace(config)
        self.assign_timer(['group'])
        self.s['light.group']['attributes'].pop('entity_id')
        self.assertEqual(self.locked_targets(),{'l','plug'})
        self.assertFalse(await self.call('plug',{'mode':'off'}))
        self.hass.services.async_call.assert_not_called()
        self.s['light.group']['attributes']['entity_id']=['light.flur','light.child']
        self.assertEqual(self.locked_targets(),{'l','group'})
        self.assertTrue(await self.call('plug',{'mode':'off'}))

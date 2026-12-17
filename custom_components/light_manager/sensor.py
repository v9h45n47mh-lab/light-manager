"""A compact native diagnostic status sensor."""
from homeassistant.components.sensor import SensorEntity, SensorDeviceClass
from homeassistant.const import UnitOfTime
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from . import DOMAIN, SIGNAL, VERSION
from .timer_entities import TimerEntity, setup_timer_entities


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([LightManagerSensor(entry.runtime_data)])
    await setup_timer_entities(hass, entry, lambda manager, ident: [TimerRemaining(manager, ident, 'remaining')])


class LightManagerSensor(SensorEntity):
    _attr_name = 'Light Manager'
    _attr_unique_id = DOMAIN + '_status'
    _attr_icon = 'mdi:lightbulb-auto'
    _attr_should_poll = False

    def __init__(self, manager):
        self.manager = manager

    async def async_added_to_hass(self):
        self.async_on_remove(async_dispatcher_connect(self.hass, SIGNAL, self.async_write_ha_state))

    @property
    def native_value(self):
        if self.manager.errors or self.manager.engine.warnings: return 'Hinweis'
        return 'Urlaub' if self.manager.engine.config['vacation'] else 'Bereit'

    @property
    def extra_state_attributes(self):
        return {'version': VERSION, 'lampen': len(self.manager.engine.config['lamps']),
                'programme': len(self.manager.engine.config['programs']),
                'aktive_sensorregeln': sum(r['active'] for r in self.manager.engine.rules),
                'hinweise': len(self.manager.errors) + len(self.manager.engine.warnings)}

class TimerRemaining(TimerEntity, SensorEntity):
    """Remaining seconds, updated on the existing five-second manager pulse."""
    _attr_icon = 'mdi:timer-outline'
    _attr_device_class = SensorDeviceClass.DURATION
    _attr_native_unit_of_measurement = UnitOfTime.SECONDS

    @property
    def native_value(self):
        return self.remaining_seconds

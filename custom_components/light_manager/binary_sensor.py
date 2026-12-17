"""Native running/idle status for each timer."""
from homeassistant.components.binary_sensor import BinarySensorEntity

from .timer_entities import TimerEntity, setup_timer_entities


async def async_setup_entry(hass, entry, async_add_entities):
    await setup_timer_entities(hass, entry, lambda manager, ident: [TimerActive(manager, ident, 'active')])


class TimerActive(TimerEntity, BinarySensorEntity):
    _attr_icon = 'mdi:timer-check-outline'

    @property
    def is_on(self):
        return self.slot is not None

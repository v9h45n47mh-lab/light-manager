"""One native start and stop button per configured timer."""
from homeassistant.components.button import ButtonEntity

from .timer_entities import TimerEntity, setup_timer_entities


async def async_setup_entry(hass, entry, async_add_entities):
    await setup_timer_entities(hass, entry, lambda manager, ident: [
        TimerButton(manager, ident, 'start'), TimerButton(manager, ident, 'stop')])


class TimerButton(TimerEntity, ButtonEntity):
    @property
    def icon(self):
        return 'mdi:play' if self.role == 'start' else 'mdi:stop'

    @property
    def available(self):
        if not super().available:
            return False
        if self.role == 'stop':
            return self.slot is not None
        return bool(self.program['enabled'] and self.program['actions'][0]['enabled'] and self.slot is None)

    async def async_press(self):
        # HA sets the real service-call context before invoking async_press.
        await self.manager.timer_from_context(self.program_id, self.role, self._context)

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

type CalendarZoomStore = {
  zoomMode: 'none' | 'out';
};

const emptyStore: CalendarZoomStore = {
  zoomMode: 'none',
};

export const useCalendarZoomStore = create<CalendarZoomStore>()(
  devtools(
    () =>
      ({
        ...emptyStore,
      }) satisfies CalendarZoomStore,
    { name: 'calendarZoomStore' },
  ),
);

export function toggleZoomMode() {
  useCalendarZoomStore.setState((state) => ({
    zoomMode: state.zoomMode === 'none' ? 'out' : 'none',
  }));
}

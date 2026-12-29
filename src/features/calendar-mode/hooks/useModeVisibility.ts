import usePreferencesStore, { type CalendarMode } from '@/features/preferences/stores/usePreferencesStore';

export const useModeVisibility = (mode: CalendarMode) => usePreferencesStore((store) => store.mode === mode);

import useFiltersStore, { type CalendarMode } from '@/features/filters/stores/useFilterStore';

export const useModeVisibility = (mode: CalendarMode) => useFiltersStore((store) => store.mode === mode);

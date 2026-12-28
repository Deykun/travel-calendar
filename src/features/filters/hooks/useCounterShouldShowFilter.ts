import usePreferencesStore from '@/features/preferences/stores/usePreferencesStore';
import useDataStore from '@/features/settings/stores/useDateStore';

// The saved activity type can be missing in the data (another import, preferences persisted before it), "all" is always there
export const useCounterShouldShowFilter = () => {
  const counterShouldShowFilter = usePreferencesStore((store) => store.calendar.counterShouldShowFilter);
  const hasFilterInData = useDataStore((store) => store.totalKmByActivityType?.[counterShouldShowFilter] !== undefined);

  return hasFilterInData ? counterShouldShowFilter : 'all';
};

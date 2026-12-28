import usePreferencesStore from '@/features/preferences/stores/usePreferencesStore';
import useDataStore from '@/features/settings/stores/useDateStore';

export const useCounterShouldShowFilter = () => {
  const counterShouldShowFilter = usePreferencesStore((store) => store.calendar.counterShouldShowFilter);
  const hasFilterInData = useDataStore((store) => store.totalKmByActivityType?.[counterShouldShowFilter] !== undefined);

  return hasFilterInData ? counterShouldShowFilter : 'all';
};

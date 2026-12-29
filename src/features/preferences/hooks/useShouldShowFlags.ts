import { useMemo } from 'react';

import useFiltersStore from '@/features/filters/stores/useFilterStore';
import usePreferencesStore from '@/features/preferences/stores/usePreferencesStore';

export const useShouldShowFlags = () => {
  const mode = useFiltersStore((store) => store.mode);
  const counterShouldShow = usePreferencesStore((store) => store.calendar.counterShouldShow);
  const storedShouldShowFlags = usePreferencesStore((store) => store.flags.shouldShowFlags);

  return useMemo(() => {
    const isSportMode = mode === 'sport';
    if (isSportMode) {
      return {
        shouldShowFlags: counterShouldShow === 'totalDistanceInOneDayInOneCountry',
        isDisabled: true,
      };
    }

    const isCounterShowingFirstVisit = counterShouldShow === 'totalFirstVisitCountriesAbroad';

    return {
      shouldShowFlags: isCounterShowingFirstVisit || storedShouldShowFlags,
      isDisabled: isSportMode || isCounterShowingFirstVisit,
    };
  }, [counterShouldShow, mode, storedShouldShowFlags]);
};

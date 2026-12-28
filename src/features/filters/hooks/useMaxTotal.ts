import usePreferencesStore from '@/features/preferences/stores/usePreferencesStore';
import { getDayValueFromKm } from '@/utils/distance';

import useFiltersStore from '../stores/useFilterStore';
import { useCounterShouldShowFilter } from './useCounterShouldShowFilter';
import { useTimeRange } from './useRange';

export const useMaxTotal = () => {
  const { fromYear, toYear } = useTimeRange({ shouldUseDataFrom: true });
  const counterShouldShow = usePreferencesStore((store) => store.calendar.counterShouldShow);
  const counterShouldShowFilter = useCounterShouldShowFilter();

  const maxTotal = useFiltersStore((store) => {
    if (counterShouldShow === 'numberOfCountries') {
      return store.filtered.summary.maxCountriesInDay;
    }

    if (counterShouldShow === 'yearOfUnlocking' || counterShouldShow === 'lastYearAbroad') {
      if (toYear && fromYear) {
        return toYear - fromYear;
      }

      return 0;
    }

    if (counterShouldShow === 'yearsAbroad') {
      return store.filtered.summary.maxYearsAbroadInDay;
    }

    if (counterShouldShow === 'numberOfUnlockedCountries') {
      return store.filtered.summary.maxCountriesUnlockedInDay;
    }

    if (counterShouldShow === 'totalDistance') {
      // Same value as the day gets, filtered data persisted before tracking distances doesn't have it
      return getDayValueFromKm(
        store.filtered.summary.maxTotalDistanceInDayByActivityType?.[counterShouldShowFilter] || 0,
      );
    }

    if (counterShouldShow === 'totalDistanceInOneDay') {
      // Same value as the day gets, filtered data persisted before tracking it doesn't have it
      return getDayValueFromKm(
        store.filtered.summary.maxDistanceInOneDayByActivityType?.[counterShouldShowFilter] || 0,
      );
    }

    return store.filtered.summary.maxYearsAbroadInDay;
  });

  return maxTotal;
};

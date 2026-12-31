import { useMemo } from 'react';

import usePreferencesStore from '@/features/preferences/stores/usePreferencesStore';
import { EMPTY_ARRAY } from '@/utils/empty';

import type { SummaryDay, SummaryWeekday } from '../stores/useFilterStore';
import { getYearsAbroad } from '../utils/get-years-abroad';
import { getFlagsEntriesGroupedByYearSimple } from './flags-for-dates/getFlagsEntriesGroupedByYear';
import { useCounterShouldShowFilter } from './useCounterShouldShowFilter';
import type { FlagData } from './useFlagsForDate';

export function useFlagsWithDistance(
  byYearByCountryByActivityType: SummaryDay['byYear'] | SummaryWeekday['byYear'] | undefined,
  {
    shouldShowDistance = true,
    shouldShowUnlockedCountries = true,
    shouldGroupConsecutiveYears = false,
    distanceMode = 'total',
  }: {
    shouldShowDistance?: boolean;
    shouldShowUnlockedCountries?: boolean;
    // Grouped flags cover many years, so they only fit the total distanceMode
    shouldGroupConsecutiveYears?: boolean;
    distanceMode?: 'total' | 'totalDay';
  } = {},
) {
  const counterShouldShow = usePreferencesStore((store) => store.calendar.counterShouldShow);
  const shouldHighlightNewCountries = usePreferencesStore((store) => store.calendar.shouldHighlightNewCountries);
  const activityType = useCounterShouldShowFilter();

  const { flags, isNewCountryActive } = useMemo(() => {
    const countriesUnlockedThisDay = shouldShowUnlockedCountries
      ? byYearByCountryByActivityType?.meta.countriesUnlockedThisDay || EMPTY_ARRAY
      : EMPTY_ARRAY;

    const { periodsByIds } = getFlagsEntriesGroupedByYearSimple({
      countriesCodesByYear: Object.fromEntries(
        getYearsAbroad(byYearByCountryByActivityType).map((year) => [
          year,
          Object.keys(byYearByCountryByActivityType?.[year]?.byCountry ?? {}),
        ]),
      ),
      shouldGroupConsecutiveYears,
      countriesUnlockedThisDay,
    });

    const abroadFlags: FlagData[] = Object.values(periodsByIds);

    if (shouldShowDistance) {
      abroadFlags.forEach((flag) => {
        // Ungrouped, so from is the flag's only year
        const byCountry =
          distanceMode === 'totalDay'
            ? byYearByCountryByActivityType?.[`${flag.from}`]?.byCountry
            : byYearByCountryByActivityType?.meta.byCountry;

        flag.distance = byCountry?.[flag.countryCode]?.byActivity[activityType] || 0;
      });
    }

    const isNewCountry =
      (shouldHighlightNewCountries || counterShouldShow === 'totalFirstVisitCountriesAbroad') &&
      countriesUnlockedThisDay.length > 0;

    return {
      flags: abroadFlags,
      isNewCountryActive: isNewCountry,
    };
  }, [
    activityType,
    byYearByCountryByActivityType,
    counterShouldShow,
    distanceMode,
    shouldGroupConsecutiveYears,
    shouldHighlightNewCountries,
    shouldShowDistance,
    shouldShowUnlockedCountries,
  ]);

  return {
    flags,
    isNewCountryActive,
  };
}

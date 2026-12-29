import { useMemo } from 'react';

import usePreferencesStore from '@/features/preferences/stores/usePreferencesStore';

import { getFlagsEntriesGroupedByYearSimple } from './flags-for-dates/getFlagsEntriesGroupedByYear';

export function useFlagsSimple(
  countriesCodesByYear:
    | undefined
    | {
        [year: string]: string[];
        [year: number]: string[];
      },
  {
    shouldGroupConsecutiveYears = true,
    countriesUnlockedThisDay = [],
  }: {
    shouldGroupConsecutiveYears?: boolean;
    countriesUnlockedThisDay?: string[];
  } = {},
) {
  const counterShouldShow = usePreferencesStore((store) => store.calendar.counterShouldShow);
  const shouldHighlightNewCountries = usePreferencesStore((store) => store.calendar.shouldHighlightNewCountries);

  const { flags, isNewCountryActive } = useMemo(() => {
    const { periodsByIds } = getFlagsEntriesGroupedByYearSimple({
      countriesCodesByYear,
      shouldGroupConsecutiveYears,
      countriesUnlockedThisDay,
    });

    const abroadFlags = Object.values(periodsByIds);

    const isNewCountry =
      (shouldHighlightNewCountries || counterShouldShow === 'totalFirstVisitCountriesAbroad') &&
      countriesUnlockedThisDay.length > 0;

    return {
      flags: abroadFlags,
      isNewCountryActive: isNewCountry,
    };
  }, [
    counterShouldShow,
    countriesCodesByYear,
    countriesUnlockedThisDay,
    shouldGroupConsecutiveYears,
    shouldHighlightNewCountries,
  ]);

  return {
    flags,
    isNewCountryActive,
  };
}

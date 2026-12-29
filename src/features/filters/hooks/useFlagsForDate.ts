import { useMemo } from 'react';

import usePreferencesStore from '@/features/preferences/stores/usePreferencesStore';
import useDataStore from '@/features/settings/stores/useDateStore';
import type { DateMMDD } from '@/types';
import { EMPTY_ARRAY, EMPTY_YYYYMMDD_ARRAY } from '@/utils/empty';

import useFiltersStore from '../stores/useFilterStore';
import { getFlagsEntriesGroupedByYear } from './flags-for-dates/getFlagsEntriesGroupedByYear';

export type FlagData = {
  countryCode: string;
  from: number;
  to: number;
  tripsKeys: string[];
  distance?: number;
  wasUnlocked?: boolean;
  isDifference?: boolean;
  hasAbroadTravel?: boolean;
};

export function useFlagsForDay(dayKey: DateMMDD, shouldForceShowHome?: boolean) {
  const shouldShowHome = usePreferencesStore((store) => store.sidebars.shouldShowHome);
  const shouldHighlightNewCountries = usePreferencesStore((store) => store.calendar.shouldHighlightNewCountries);

  const homeCountriesCodes = useFiltersStore((store) => store.activeFilters.homeCountriesCodes || EMPTY_ARRAY);
  const sourceDates = useFiltersStore(
    (store) => store.filtered.summaryByDay[dayKey]?.sourceDates || EMPTY_YYYYMMDD_ARRAY,
  );
  const countriesUnlockedThisDay = useFiltersStore(
    (store) => store.filtered.summaryByDay[dayKey]?.byYear?.meta.countriesUnlockedThisDay || EMPTY_ARRAY,
  );
  const dataByDay = useDataStore((store) => store.dataByDay);

  const { flags, isNewCountryActive } = useMemo(() => {
    const { periodsByIds } = getFlagsEntriesGroupedByYear({
      dates: sourceDates,
      dataByDay,
      countriesUnlockedThisDay,
    });

    const allFlags = Object.values(periodsByIds);

    const shouldShowHomeToUse = shouldForceShowHome ?? shouldShowHome;

    const abroadFlags = allFlags.filter(({ countryCode }) => {
      return !homeCountriesCodes.includes(countryCode);
    });

    const isNewCountry = shouldHighlightNewCountries && countriesUnlockedThisDay.length > 0;

    return {
      flags: shouldShowHomeToUse ? allFlags : abroadFlags,
      isNewCountryActive: isNewCountry,
    };
  }, [
    countriesUnlockedThisDay,
    dataByDay,
    homeCountriesCodes,
    shouldForceShowHome,
    shouldHighlightNewCountries,
    shouldShowHome,
    sourceDates,
  ]);

  return {
    flags,
    isNewCountryActive,
  };
}

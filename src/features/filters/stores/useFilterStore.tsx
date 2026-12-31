import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

import type { MonthNumber, WeekdayNumber } from '@/features/calendar/types';
import { setPreferencesForCalendarMode } from '@/features/preferences/stores/usePreferencesStore';
import useDataStore from '@/features/settings/stores/useDateStore';
import { getFiltered } from '@/features/settings/utils/get-filtered';
import type {
  DateMMDD,
  DateYYYYMMDD,
  DistanceByActivity,
  DistanceByActivityByCountry,
  DistanceByActivityByYearByCountry,
} from '@/types';

type SummaryDayByCountry = {
  [countryCode: string]: {
    countryCode: string;
    byActivity: DistanceByActivity;
  };
};

export type SummaryDayYear = {
  meta: {
    // Total for year
    byActivity: DistanceByActivity;
  };
  // Total for year for country
  byCountry: SummaryDayByCountry;
};

export type SummaryDay = {
  dayKey: DateMMDD;
  sourceDates: DateYYYYMMDD[];
  totalDays: number;
  // Only years abroad have an entry
  byYear: {
    meta: {
      // Total from all years all countries
      byActivity: DistanceByActivity;
      // Total from all years
      byCountry: SummaryDayByCountry;
      countriesUnlockedThisDay: string[];
      indexInSortingByUnlocking: number | undefined;
    };
    [year: `${number}`]: SummaryDayYear;
  };
};

export type SummaryWeekdayYear = {
  meta: {
    totalDaysAbroad: number;
    byActivity: DistanceByActivity;
  };
  byCountry: SummaryDayByCountry;
};

export type SummaryWeekday = {
  weekday: WeekdayNumber;
  totalDays: number;
  totalDaysAbroad: number;
  // Best YYYY-MM-DD of the weekday, e.g. 2024-05-01: 50
  maxDistanceInOneDayByActivityType: DistanceByActivity;
  // Best YYYY-MM-DD of a single country, e.g. 2024-05-01 pl: 40
  maxDistanceInOneCountryInOneDayByActivityType: DistanceByActivity;
  // Best YYYY-MM-DD of each country, e.g. pl: 2024-05-01: 40, de: 2023-05-02: 15
  maxDistanceInOneDayByCountry: SummaryDayByCountry;
  // Only years abroad have an entry
  byYear: {
    meta: {
      // Total from all years all countries
      byActivity: DistanceByActivity;
      // Total from all years
      byCountry: SummaryDayByCountry;
      countriesUnlockedThisDay: string[];
    };
    [year: `${number}`]: SummaryWeekdayYear;
  };
};

type SummaryMonth = {
  monthNumber: MonthNumber;
  countriesCodes: string[];
  countriesCodesByYear: {
    [year: number | string]: string[];
  };
  activeDays: DateMMDD[];
  total: number;
  totalDistanceByActivityType: DistanceByActivity;
  totalDistanceByActivityTypeByYearByCountry: DistanceByActivityByYearByCountry;
  // Best YYYY-MM, e.g. 2024-05: 320
  maxDistanceInOneYearByActivityType: DistanceByActivity;
  // Best YYYY-MM-DD of the month, e.g. 2024-05-01: 50
  maxDistanceInOneDayByActivityType: DistanceByActivity;
};

export type SummaryYear = {
  countriesUnlocked: {
    [countryCode: string]: DateYYYYMMDD;
  };
  daysUnlocked: DateMMDD[];
  totalDistanceByActivityTypeByCountry: DistanceByActivityByCountry;
};

export type StreakType = 'maxDays' | 'maxCountries';

// Max days allowed between two abroad periods for them to still count as one streak
export const GAP_BY_STREAK_KIND = {
  regular: 0,
  kind: 1,
  veryKind: 2,
} as const;

export type StreakKind = keyof typeof GAP_BY_STREAK_KIND;

export type StreakSummary = {
  type: StreakType;
  countriesCodes: string[];
  daysByCountry: {
    [countryCode: string]: number | undefined;
  };
  from: DateYYYYMMDD | undefined;
  to: DateYYYYMMDD | undefined;
  count: number;
};

export type StreaksByType = {
  [type in StreakType]: StreakSummary[];
};

export type CalendarMode = 'travel' | 'sport';

export type FiltersStoreState = {
  mode: CalendarMode;
  activeFilters: {
    homeCountriesCodes: string[];
    shouldIncludeFuture: boolean;
    from: DateYYYYMMDD | undefined;
    to: DateYYYYMMDD | undefined;
  };
  filtered: {
    summary: {
      totalDays: number;
      totalDaysAbroad: number;
      maxCountriesInDay: number;
      maxCountriesUnlockedInDay: number;
      maxYearsAbroadInDay: number;
      totalDistanceByActivityType: DistanceByActivity;
      // Best MM-DD, years summed, e.g. 05-01: 30 km (2023) + 50 km (2024) = 80
      maxTotalDistanceInDayByActivityType: DistanceByActivity;
      // Best YYYY-MM-DD, e.g. 2024-05-01: 50
      maxDistanceInOneDayByActivityType: DistanceByActivity;
      // Best YYYY-MM-DD of a single country, e.g. 2024-05-01 pl: 40
      maxDistanceInOneCountryInOneDayByActivityType: DistanceByActivity;
      activeDays: DateMMDD[];
      countriesCodes: string[];
      countriesCodesByYear: {
        [year: number | string]: string[];
      };
      countriesUnlocked: string[];
    };
    summaryByDay: {
      [dayKey: string]: SummaryDay | undefined;
    };
    summaryByWeekday: {
      [weekday in WeekdayNumber]?: SummaryWeekday;
    };
    summaryByMonth: {
      [monthKey: string]: SummaryMonth | undefined;
    };
    summaryByYear: {
      [year: number]: SummaryYear | undefined;
    };
    streaks: {
      [kind in StreakKind]: StreaksByType;
    };
  };
  general: {
    yearOfUnlockingByDateMMDD: {
      [dateMMDD: DateMMDD]: number | undefined;
    };
  };
};

export const getEmptyStreak = (type: StreakType): StreakSummary => {
  return {
    type: type,
    countriesCodes: [],
    daysByCountry: {},
    from: undefined,
    to: undefined,
    count: 0,
  };
};

export const getEmptyStreaksByType = (): StreaksByType => ({
  maxDays: [],
  maxCountries: [],
});

const emptyStore: FiltersStoreState = {
  mode: 'travel',
  activeFilters: {
    homeCountriesCodes: [],
    shouldIncludeFuture: false,
    from: undefined,
    to: undefined,
  },
  filtered: {
    summary: {
      totalDays: 0,
      totalDaysAbroad: 0,
      maxCountriesInDay: 0,
      maxCountriesUnlockedInDay: 0,
      maxYearsAbroadInDay: 0,
      totalDistanceByActivityType: { all: 0 },
      maxTotalDistanceInDayByActivityType: { all: 0 },
      maxDistanceInOneDayByActivityType: { all: 0 },
      maxDistanceInOneCountryInOneDayByActivityType: { all: 0 },
      activeDays: [],
      countriesUnlocked: [],
      countriesCodes: [],
      countriesCodesByYear: {},
    },
    summaryByDay: {},
    summaryByWeekday: {},
    summaryByMonth: {},
    summaryByYear: {},
    streaks: {
      regular: getEmptyStreaksByType(),
      kind: getEmptyStreaksByType(),
      veryKind: getEmptyStreaksByType(),
    },
  },
  general: {
    yearOfUnlockingByDateMMDD: {},
  },
};

export const useFiltersStore = create<FiltersStoreState>()(
  devtools(
    persist(
      () => ({
        ...emptyStore,
      }),
      { name: 'filterStore' },
    ),
    { name: 'filterStore' },
  ),
);

export const resetFilterStore = () => {
  useFiltersStore.setState({
    ...emptyStore,
  });
};

export const refreshFiltered = () => {
  const dataByDay = useDataStore.getState().dataByDay;

  const { filtered, general } = getFiltered(dataByDay);

  useFiltersStore.setState({
    filtered: {
      ...filtered,
    },
    general: {
      ...general,
    },
  });
};

export const setCalendarMode = (mode: CalendarMode) => {
  if (useFiltersStore.getState().mode === mode) {
    return;
  }

  useFiltersStore.setState({ mode });
  setPreferencesForCalendarMode(mode);

  refreshFiltered();
};

export const setHomeCountriesCodes = (countriesCodes: string[]) => {
  useFiltersStore.setState((state) => ({
    ...state,
    activeFilters: {
      ...state.activeFilters,
      homeCountriesCodes: countriesCodes,
    },
  }));

  refreshFiltered();
};

export const toggleHomeCountry = (countryCode: string) => {
  useFiltersStore.setState((state) => ({
    ...state,
    activeFilters: {
      ...state.activeFilters,
      homeCountriesCodes: state.activeFilters.homeCountriesCodes.includes(countryCode)
        ? state.activeFilters.homeCountriesCodes.filter((code) => code !== countryCode)
        : [...state.activeFilters.homeCountriesCodes, countryCode],
    },
  }));

  refreshFiltered();
};

export const setDateFilter = (from: DateYYYYMMDD | undefined, to: DateYYYYMMDD | undefined) => {
  useFiltersStore.setState((state) => ({
    ...state,
    activeFilters: {
      ...state.activeFilters,
      from,
      to,
    },
  }));

  refreshFiltered();
};

export const setFromFilter = (from: DateYYYYMMDD | undefined) => {
  useFiltersStore.setState((state) => ({
    ...state,
    activeFilters: {
      ...state.activeFilters,
      from,
    },
  }));

  refreshFiltered();
};

export const setToFilter = (to: DateYYYYMMDD | undefined) => {
  useFiltersStore.setState((state) => ({
    ...state,
    activeFilters: {
      ...state.activeFilters,
      to,
    },
  }));

  refreshFiltered();
};

export const toggleShouldIncludeFuture = () => {
  useFiltersStore.setState((state) => ({
    ...state,
    activeFilters: {
      ...state.activeFilters,
      shouldIncludeFuture: !state.activeFilters.shouldIncludeFuture,
    },
  }));

  refreshFiltered();
};

export default useFiltersStore;

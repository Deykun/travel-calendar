import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

import type { CalendarMode, StreakKind } from '@/features/filters/stores/useFilterStore';

export type CounterShowOption =
  | 'totalCountriesAbroad'
  | 'totalYearsAbroad'
  | 'yearOfUnlocking'
  | 'lastYearAbroad'
  | 'totalFirstVisitCountriesAbroad'
  | 'totalDistance'
  | 'totalDistanceInOneDay'
  | 'totalDistanceInOneDayInOneCountry';

export type FlagsSortOption = 'lastVisited' | 'rarest';

export type FlagsDisplayMode = 'single' | 'sharp' | 'blend';

export type PreferencesStoreState = {
  calendar: {
    counterShouldShow: CounterShowOption;
    counterShouldShowFilter: string;
    shouldCounterUseScale: boolean;
    shouldHighlightNewCountries: boolean;
  };
  flags: {
    shouldShowFlags: boolean;
    displayMode: FlagsDisplayMode;
    sortBy: FlagsSortOption;
  };
  numbers: {
    shouldShowNumber: boolean;
  };
  sidebars: {
    shouldShowHome: boolean;
  };
  streaks: {
    shouldShowStreaks: boolean;
    typeToShow: StreakKind;
    shouldHighlightNewCountries: boolean;
  };
  date: {
    shouldFilterToSingleYear: boolean;
  };
  differences: {
    shouldShowDifferencesCounters: boolean;
    shouldHighlightDays: boolean;
    shouldHighlightFlags: boolean;
  };
};

const emptyStore: PreferencesStoreState = {
  calendar: {
    counterShouldShow: 'totalCountriesAbroad',
    counterShouldShowFilter: 'all',
    shouldCounterUseScale: false,
    shouldHighlightNewCountries: true,
  },
  flags: {
    shouldShowFlags: true,
    displayMode: 'sharp',
    sortBy: 'lastVisited',
  },
  numbers: {
    shouldShowNumber: true,
  },
  sidebars: {
    shouldShowHome: false,
  },
  streaks: {
    shouldShowStreaks: true,
    typeToShow: 'kind',
    shouldHighlightNewCountries: true,
  },
  date: {
    shouldFilterToSingleYear: false,
  },
  differences: {
    shouldShowDifferencesCounters: false,
    shouldHighlightDays: true,
    shouldHighlightFlags: true,
  },
};

export const usePreferencesStore = create<PreferencesStoreState>()(
  devtools(
    persist(
      () => ({
        ...emptyStore,
      }),
      { name: 'preferencesStore' },
    ),
    { name: 'preferencesStore' },
  ),
);

export const resetPreferencesStore = () => {
  usePreferencesStore.setState({
    ...emptyStore,
  });
};

export const setPreferencesForCalendarMode = (mode: CalendarMode) => {
  usePreferencesStore.setState((state) => ({
    calendar: {
      ...state.calendar,
      counterShouldShow: mode === 'travel' ? 'totalCountriesAbroad' : 'totalDistanceInOneDay',
      counterShouldShowFilter: 'all',
    },
  }));
};

export const toggleShouldShowHomeInSidebar = (valueToSet?: boolean) => {
  usePreferencesStore.setState((state) => ({
    sidebars: {
      ...state.sidebars,
      shouldShowHome: valueToSet ?? !state.sidebars.shouldShowHome,
    },
  }));
};

export const toggleShouldShowFlags = (valueToSet?: boolean) => {
  usePreferencesStore.setState((state) => ({
    flags: {
      ...state.flags,
      shouldShowFlags: valueToSet ?? !state.flags.shouldShowFlags,
    },
  }));
};

export const setFlagsDisplayMode = (displayMode: FlagsDisplayMode) => {
  usePreferencesStore.setState((state) => ({
    flags: {
      ...state.flags,
      displayMode: displayMode,
    },
  }));
};

export const sortFlagsBy = (sortBy: FlagsSortOption) => {
  usePreferencesStore.setState((state) => ({
    flags: {
      ...state.flags,
      sortBy,
    },
  }));
};

export const toggleShouldShowNumber = (valueToSet?: boolean) => {
  usePreferencesStore.setState((state) => ({
    numbers: {
      ...state.numbers,
      shouldShowNumber: valueToSet ?? !state.numbers.shouldShowNumber,
    },
  }));
};

export const toggleShouldHighlightNewCountriesInCalendar = (valueToSet?: boolean) => {
  usePreferencesStore.setState((state) => ({
    calendar: {
      ...state.calendar,
      shouldHighlightNewCountries: valueToSet ?? !state.calendar.shouldHighlightNewCountries,
    },
  }));
};

export const toggleShouldShowStreaks = (valueToSet?: boolean) => {
  usePreferencesStore.setState((state) => ({
    streaks: {
      ...state.streaks,
      shouldShowStreaks: valueToSet ?? !state.streaks.shouldShowStreaks,
    },
  }));
};

export const toggleShouldHighlightNewCountriesInStreaks = (valueToSet?: boolean) => {
  usePreferencesStore.setState((state) => ({
    streaks: {
      ...state.streaks,
      shouldHighlightNewCountries: valueToSet ?? !state.streaks.shouldHighlightNewCountries,
    },
  }));
};

export const toggleShouldCounterUseScale = (valueToSet?: boolean) => {
  usePreferencesStore.setState((state) => ({
    calendar: {
      ...state.calendar,
      shouldCounterUseScale: valueToSet ?? !state.calendar.shouldCounterUseScale,
    },
  }));
};

export const toggleShouldFilterToSingleYear = (valueToSet?: boolean) => {
  usePreferencesStore.setState((state) => ({
    date: {
      ...state.date,
      shouldFilterToSingleYear: valueToSet ?? !state.date.shouldFilterToSingleYear,
    },
  }));
};

export const toggleShouldShowDifferencesCounters = (valueToSet?: boolean) => {
  usePreferencesStore.setState((state) => ({
    differences: {
      ...state.differences,
      shouldShowDifferencesCounters: valueToSet ?? !state.differences.shouldShowDifferencesCounters,
    },
  }));
};

export const toggleShouldHighlightDays = (valueToSet?: boolean) => {
  usePreferencesStore.setState((state) => ({
    differences: {
      ...state.differences,
      shouldHighlightDays: valueToSet ?? !state.differences.shouldHighlightDays,
    },
  }));
};

export const toggleShouldHighlightFlags = (valueToSet?: boolean) => {
  usePreferencesStore.setState((state) => ({
    differences: {
      ...state.differences,
      shouldHighlightFlags: valueToSet ?? !state.differences.shouldHighlightFlags,
    },
  }));
};

export const setCounterShouldShow = (value: CounterShowOption) => {
  usePreferencesStore.setState((state) => ({
    calendar: {
      ...state.calendar,
      counterShouldShow: value,
    },
  }));
};

export const setCounterShouldShowFilter = (value: string) => {
  usePreferencesStore.setState((state) => ({
    calendar: {
      ...state.calendar,
      counterShouldShowFilter: value,
    },
  }));
};

export const setStreakTypeToUse = (typeToShow: PreferencesStoreState['streaks']['typeToShow']) => {
  usePreferencesStore.setState((state) => ({
    streaks: {
      ...state.streaks,
      typeToShow: typeToShow,
    },
  }));
};

export default usePreferencesStore;

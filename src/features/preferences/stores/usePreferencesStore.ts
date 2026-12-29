import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

import { type StreakKind, refreshFiltered } from '@/features/filters/stores/useFilterStore';

export type CounterShowOption =
  | 'totalCountriesAbroad'
  | 'totalYearsAbroad'
  | 'yearOfUnlocking'
  | 'lastYearAbroad'
  | 'totalFirstVisitCountriesAbroad'
  | 'totalDistance'
  | 'totalDistanceInOneDay';

export type FlagsSortOption = 'lastVisited' | 'rarest';

export type FlagsDisplayMode = 'single' | 'sharp' | 'blend';

export type CalendarMode = 'travel' | 'sport';

export type PreferencesStoreState = {
  mode: CalendarMode;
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
  mode: 'travel',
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

export const setCalendarMode = (mode: CalendarMode) => {
  usePreferencesStore.setState((state) => ({
    mode,
    calendar: {
      ...state.calendar,
      counterShouldShow: mode === 'travel' ? 'totalCountriesAbroad' : 'totalDistanceInOneDay',
      counterShouldShowFilter: '',
    },
    flags: {
      ...state.flags,
      shouldShowFlags: mode === 'travel',
    },
    numbers: {
      shouldShowNumber: mode === 'sport' || state.numbers.shouldShowNumber,
    },
  }));

  refreshFiltered();
};

export const toggleShouldShowHomeInSidebar = () => {
  usePreferencesStore.setState((state) => ({
    sidebars: {
      ...state.sidebars,
      shouldShowHome: !state.sidebars.shouldShowHome,
    },
  }));
};

export const toggleShouldShowFlags = () => {
  usePreferencesStore.setState((state) => ({
    flags: {
      ...state.flags,
      shouldShowFlags: !state.flags.shouldShowFlags,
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

export const toggleShouldShowNumber = () => {
  usePreferencesStore.setState((state) => ({
    numbers: {
      ...state.numbers,
      shouldShowNumber: !state.numbers.shouldShowNumber,
    },
  }));
};

export const toggleShouldHighlightNewCountriesInCalendar = () => {
  usePreferencesStore.setState((state) => ({
    calendar: {
      ...state.calendar,
      shouldHighlightNewCountries: !state.calendar.shouldHighlightNewCountries,
    },
  }));
};

export const toggleShouldHighlightNewCountriesInStreaks = () => {
  usePreferencesStore.setState((state) => ({
    streaks: {
      ...state.streaks,
      shouldHighlightNewCountries: !state.streaks.shouldHighlightNewCountries,
    },
  }));
};

export const toggleShouldCounterUseScale = () => {
  usePreferencesStore.setState((state) => ({
    calendar: {
      ...state.calendar,
      shouldCounterUseScale: !state.calendar.shouldCounterUseScale,
    },
  }));
};

export const toggleShouldFilterToSingleYear = () => {
  usePreferencesStore.setState((state) => ({
    date: {
      ...state.date,
      shouldFilterToSingleYear: !state.date.shouldFilterToSingleYear,
    },
  }));
};

export const toggleShouldShowDifferencesCounters = () => {
  usePreferencesStore.setState((state) => ({
    differences: {
      ...state.differences,
      shouldShowDifferencesCounters: !state.differences.shouldShowDifferencesCounters,
    },
  }));
};

export const toggleShouldHighlightDays = () => {
  usePreferencesStore.setState((state) => ({
    differences: {
      ...state.differences,
      shouldHighlightDays: !state.differences.shouldHighlightDays,
    },
  }));
};

export const toggleShouldHighlightFlags = () => {
  usePreferencesStore.setState((state) => ({
    differences: {
      ...state.differences,
      shouldHighlightFlags: !state.differences.shouldHighlightFlags,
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

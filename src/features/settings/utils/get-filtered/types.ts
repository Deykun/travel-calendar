import type { MonthNumber } from '@/features/calendar/types';
import type { FiltersStoreState, StreakSummary } from '@/features/filters/stores/useFilterStore';
import type { DateMMDD, DateYYYYMMDD, DistanceByActivity } from '@/types';

export type StackByDay = {
  summaryByDay: FiltersStoreState['filtered']['summaryByDay'];
  streaks: StreakSummary[];
  current: {
    streak: StreakSummary;
  };
  indexInSortingByUnlocking: number;
  dateOfUnlockingByCountry: {
    [countryCode: string]: DateYYYYMMDD;
  };
  yearOfUnlockingByDateMMDD: {
    [dateMMDD: DateMMDD]: number;
  };
  totalDistanceByActivityTypeByYearByMonth: {
    [monthNumber in MonthNumber]?: {
      [year: number]: DistanceByActivity;
    };
  };
};

export type StackByMonth = Pick<FiltersStoreState['filtered'], 'summaryByMonth' | 'summary'>;

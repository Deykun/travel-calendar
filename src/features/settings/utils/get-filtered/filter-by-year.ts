import type { FiltersStoreState, SummaryYear } from '@/features/filters/stores/useFilterStore';
import type { DateMMDD } from '@/types';
import { filterEmpty, mergeUniqueAndSort } from '@/utils/array';
import { getYearFromDate } from '@/utils/date';
import { addDistanceByActivity } from '@/utils/distance';

import type { StackByDay, StackByMonth } from './types';

type FilterByYearParams = Pick<StackByDay, 'dateOfUnlockingByCountry' | 'yearOfUnlockingByDateMMDD'> &
  Pick<StackByMonth, 'summaryByMonth'>;

type SummaryByYear = FiltersStoreState['filtered']['summaryByYear'];

const getOrCreateSummaryYear = (summaryByYear: SummaryByYear, year: number): SummaryYear => {
  const existing = summaryByYear[year];

  if (existing) {
    return existing;
  }

  const created: SummaryYear = {
    countriesUnlocked: {},
    daysUnlocked: [],
    totalDistanceByActivityTypeByCountry: { all: { all: 0 } },
  };

  summaryByYear[year] = created;

  return created;
};

export const filterByYear = ({
  dateOfUnlockingByCountry,
  yearOfUnlockingByDateMMDD,
  summaryByMonth,
}: FilterByYearParams): SummaryByYear => {
  const summaryByYear: SummaryByYear = {};
  Object.entries(dateOfUnlockingByCountry).forEach(([countryCode, dateYYYYMMDD]) => {
    const summaryYear = getOrCreateSummaryYear(summaryByYear, getYearFromDate(dateYYYYMMDD));

    summaryYear.countriesUnlocked[countryCode] = dateYYYYMMDD;
  });

  Object.entries(yearOfUnlockingByDateMMDD).forEach(([dateMMDD, year]) => {
    const summaryYear = getOrCreateSummaryYear(summaryByYear, year);

    summaryYear.daysUnlocked = mergeUniqueAndSort(summaryYear.daysUnlocked, [dateMMDD as DateMMDD]);
  });

  Object.values(summaryByMonth)
    .filter(filterEmpty)
    .forEach(({ totalDistanceByActivityTypeByYearByCountry }) => {
      Object.entries(totalDistanceByActivityTypeByYearByCountry).forEach(
        ([countryCode, totalDistanceByActivityTypeByYear]) => {
          Object.entries(totalDistanceByActivityTypeByYear).forEach(([year, distanceByActivity]) => {
            const { totalDistanceByActivityTypeByCountry } = getOrCreateSummaryYear(summaryByYear, Number(year));

            addDistanceByActivity(
              (totalDistanceByActivityTypeByCountry[countryCode] ??= { all: 0 }),
              distanceByActivity,
            );
          });
        },
      );
    });

  return summaryByYear;
};

import { isAfter } from 'date-fns';
import { isBefore } from 'date-fns/isBefore';

import type { FiltersStoreState, SummaryDayYear } from '@/features/filters/stores/useFilterStore';
import type { DateYYYYMMDD, DistanceByActivity } from '@/types';
import { mergeUnique } from '@/utils/array';
import { addDistanceByActivity } from '@/utils/distance';

import { getDateWithoutYear, getIsFuture, stringDateToObject } from '../../../../utils/date';
import type { DataStoreState } from '../../stores/useDateStore';
import { closeCurrentStreak, extendCurrentStreak } from './core/streaks';
import { extendYearSummary } from './core/year-summary';
import type { StackByDay } from './types';

type FilterStackByDayParams = {
  dataByDay: DataStoreState['dataByDay'];
  activeFilters: FiltersStoreState['activeFilters'];
};

export const filterStackByDay = (
  stack: StackByDay,
  dateYYYYMMDD: DateYYYYMMDD,
  { dataByDay, activeFilters }: FilterStackByDayParams,
): StackByDay => {
  const { homeCountriesCodes, from, to, shouldIncludeFuture } = activeFilters;
  const dataDay = dataByDay[dateYYYYMMDD];

  if (!dataDay) {
    // No data should result in ended streak
    stack = closeCurrentStreak(stack);

    return stack;
  }

  const filteredCountriesForDay = dataDay.countriesCodes.filter(
    (country) => homeCountriesCodes.includes(country) === false,
  );

  const dayWithoutYear = getDateWithoutYear(dataDay.date);
  const { year } = stringDateToObject(dataDay.date);
  const isFuture = getIsFuture(dataDay.date);

  if (!isFuture || shouldIncludeFuture) {
    stack = extendYearSummary(stack, dataDay.date, filteredCountriesForDay);
  }

  const isLastDayOfRange = to === dataDay.date;

  const isBeforeRange = from && isBefore(dataDay.date, from);
  if (isBeforeRange) {
    return stack;
  }

  const isAfterRange = to && isAfter(dataDay.date, to);
  if (isAfterRange) {
    return stack;
  }

  if (isFuture && !shouldIncludeFuture) {
    return stack;
  }

  if (!year) {
    return stack;
  }

  const filteredUnlockedForDay = (dataDay.countriesUnlockedThisDay ?? []).filter(
    (country) => homeCountriesCodes.includes(country) === false,
  );

  if (!stack.summaryByDay[dayWithoutYear]) {
    stack.summaryByDay[dayWithoutYear] = {
      dayKey: dayWithoutYear,
      sourceDates: [],
      totalDays: 0,
      byYear: {
        meta: {
          byActivity: { all: 0 },
          byCountry: {},
          countriesUnlockedThisDay: [],
          indexInSortingByUnlocking: undefined,
        },
      },
    };
  }

  const { byYear } = stack.summaryByDay[dayWithoutYear];

  stack.summaryByDay[dayWithoutYear].totalDays += 1;
  stack.summaryByDay[dayWithoutYear].sourceDates = mergeUnique(stack.summaryByDay[dayWithoutYear].sourceDates, [
    dataDay.date,
  ]);

  // It can be both if the selected day is when we go abroad or when we return.
  const isAbroad = filteredCountriesForDay.length > 0;

  if (isAbroad) {
    const summaryYear: SummaryDayYear = { meta: { byActivity: { all: 0 } }, byCountry: {} };

    filteredCountriesForDay.forEach((countryCode) => {
      const byActivity: DistanceByActivity = { all: 0, ...dataDay.distanceByCountryByActivity?.[countryCode] };
      const totalForCountry = (byYear.meta.byCountry[countryCode] ??= { countryCode, byActivity: { all: 0 } });

      summaryYear.byCountry[countryCode] = { countryCode, byActivity };
      addDistanceByActivity(summaryYear.meta.byActivity, byActivity);
      addDistanceByActivity(totalForCountry.byActivity, byActivity);
    });

    addDistanceByActivity(byYear.meta.byActivity, summaryYear.meta.byActivity);
    byYear[`${year}`] = summaryYear;

    if (byYear.meta.indexInSortingByUnlocking === undefined) {
      stack.indexInSortingByUnlocking += 1;
      byYear.meta.indexInSortingByUnlocking = stack.indexInSortingByUnlocking;
    }

    byYear.meta.countriesUnlockedThisDay = mergeUnique(byYear.meta.countriesUnlockedThisDay, filteredUnlockedForDay);
  }

  // We don't break streaks if someone visits the country but the same day they were abroad
  const shouldStopStreak = !isAbroad || isLastDayOfRange;
  const shouldExtendStreak = isAbroad;

  if (shouldExtendStreak) {
    stack = extendCurrentStreak(stack, dateYYYYMMDD, filteredCountriesForDay);
  }

  if (shouldStopStreak) {
    stack = closeCurrentStreak(stack);
  }

  return stack;
};

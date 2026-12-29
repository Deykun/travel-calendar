import { getDaysInMonth } from '@/features/calendar/utils/get-days';
import type { FiltersStoreState, SummaryDay } from '@/features/filters/stores/useFilterStore';
import { getYearsAbroad } from '@/features/filters/utils/get-years-abroad';
import { mergeUnique, mergeUniqueAndSort } from '@/utils/array';
import { addDistanceByActivity, setMaxDistanceByActivity } from '@/utils/distance';

import { getMonthWithoutDay } from '../../../../utils/date';
import type { StackByMonth } from './types';

type FilterStackByMonthParams = {
  activeFilters: FiltersStoreState['activeFilters'];
};

export const filterStackByMonth = (
  stack: StackByMonth,
  summaryDay: SummaryDay,
  { activeFilters }: FilterStackByMonthParams,
): StackByMonth => {
  const { homeCountriesCodes } = activeFilters;
  const { byYear } = summaryDay;
  const yearsAbroad = getYearsAbroad(byYear);
  const countriesCodes = Object.keys(byYear.meta.byCountry);

  stack.summary.totalDays += summaryDay.totalDays;
  stack.summary.totalDaysAbroad += yearsAbroad.length;
  addDistanceByActivity(stack.summary.totalDistanceByActivityType, byYear.meta.byActivity);

  const monthNumber = getMonthWithoutDay(summaryDay.dayKey);

  if (!stack.summaryByMonth[monthNumber]) {
    stack.summaryByMonth[monthNumber] = {
      monthNumber,
      countriesCodes: [],
      countriesCodesByYear: {},
      activeDays: [],
      total: getDaysInMonth(monthNumber),
      totalDistanceByActivityType: { all: 0 },
      totalDistanceByActivityTypeByYearByCountry: { all: {} },
      maxDistanceInOneYearByActivityType: { all: 0 },
      maxDistanceInOneDayByActivityType: { all: 0 },
    };
  }

  addDistanceByActivity(stack.summaryByMonth[monthNumber].totalDistanceByActivityType, byYear.meta.byActivity);

  const {
    totalDistanceByActivityTypeByYearByCountry,
    maxDistanceInOneYearByActivityType,
    maxDistanceInOneDayByActivityType,
    countriesCodesByYear,
  } = stack.summaryByMonth[monthNumber];

  yearsAbroad.forEach((year) => {
    const summaryYear = byYear[year];

    if (!summaryYear) {
      return;
    }

    addDistanceByActivity(
      (totalDistanceByActivityTypeByYearByCountry.all[year] ??= { all: 0 }),
      summaryYear.meta.byActivity,
    );
    setMaxDistanceByActivity(maxDistanceInOneDayByActivityType, summaryYear.meta.byActivity);
    setMaxDistanceByActivity(stack.summary.maxDistanceInOneDayByActivityType, summaryYear.meta.byActivity);

    Object.values(summaryYear.byCountry).forEach(({ countryCode, byActivity }) => {
      const totalDistanceByActivityTypeByYear = (totalDistanceByActivityTypeByYearByCountry[countryCode] ??= {});

      addDistanceByActivity((totalDistanceByActivityTypeByYear[year] ??= { all: 0 }), byActivity);
      setMaxDistanceByActivity(stack.summary.maxDistanceInOneCountryInOneDayByActivityType, byActivity);
    });

    const yearCountriesCodes = Object.keys(summaryYear.byCountry);

    countriesCodesByYear[year] = mergeUniqueAndSort(countriesCodesByYear[year], yearCountriesCodes);
    stack.summary.countriesCodesByYear[year] = mergeUnique(
      stack.summary.countriesCodesByYear[year],
      yearCountriesCodes,
    );
  });

  // Year totals only grow, so their running max ends as the max of the full month
  Object.values(totalDistanceByActivityTypeByYearByCountry.all).forEach((distanceByActivity) => {
    setMaxDistanceByActivity(maxDistanceInOneYearByActivityType, distanceByActivity);
  });

  const activeCountriesCodes = countriesCodes.filter((country) => homeCountriesCodes.includes(country) === false);

  if (activeCountriesCodes.length > stack.summary.maxCountriesInDay) {
    stack.summary.maxCountriesInDay = activeCountriesCodes.length;
  }

  if (yearsAbroad.length > stack.summary.maxYearsAbroadInDay) {
    stack.summary.maxYearsAbroadInDay = yearsAbroad.length;
  }

  setMaxDistanceByActivity(stack.summary.maxTotalDistanceInDayByActivityType, byYear.meta.byActivity);

  stack.summaryByMonth[monthNumber].countriesCodes = mergeUnique(
    stack.summaryByMonth[monthNumber].countriesCodes,
    countriesCodes,
  );

  const isAbroad = activeCountriesCodes.length > 0;

  if (isAbroad) {
    stack.summaryByMonth[monthNumber].activeDays = mergeUniqueAndSort(stack.summaryByMonth[monthNumber].activeDays, [
      summaryDay.dayKey,
    ]);
    stack.summary.activeDays = mergeUniqueAndSort(stack.summary.activeDays, [summaryDay.dayKey]);
    stack.summary.countriesCodes = mergeUnique(stack.summary.countriesCodes, activeCountriesCodes);
    stack.summary.countriesUnlocked = mergeUnique(
      stack.summary.countriesUnlocked,
      byYear.meta.countriesUnlockedThisDay,
    );

    if (byYear.meta.countriesUnlockedThisDay.length > stack.summary.maxCountriesUnlockedInDay) {
      stack.summary.maxCountriesUnlockedInDay = byYear.meta.countriesUnlockedThisDay.length;
    }
  }

  return stack;
};

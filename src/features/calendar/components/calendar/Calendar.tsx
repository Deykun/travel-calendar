import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useCounterShouldShowFilter } from '@/features/filters/hooks/useCounterShouldShowFilter';
import { useTimeRange } from '@/features/filters/hooks/useRange';
import { useShouldShowNumber } from '@/features/preferences/hooks/useShouldShowNumber';
import usePreferencesStore, { type CounterShowOption } from '@/features/preferences/stores/usePreferencesStore';
import useDataStore from '@/features/settings/stores/useDateStore';
import { classNamesLayoutGap, classNamesLayoutGrid, classNamesLayoutPx } from '@/layouts/layout-app';
import { cn } from '@/utils/tailwind';

import { DAYS_GROUPED_BY_MONTHS } from '../../utils/get-days';
import { Month } from './Month';

type Props = {
  className?: string;
};

const titleByCountryShouldShow: Record<CounterShowOption, string> = {
  totalCountriesAbroad: 'summary.totalCountries',
  totalYearsAbroad: 'summary.totalYearsAbroad',
  totalFirstVisitCountriesAbroad: 'summary.totalFirstVisitCountriesAbroad',
  yearOfUnlocking: 'summary.yearOfUnlocking',
  lastYearAbroad: 'summary.lastYearAbroad',
  totalDistance: 'summary.totalDistance',
  totalDistanceInOneDay: 'summary.totalDistanceInOneDay',
  totalDistanceInOneDayInOneCountry: 'summary.totalDistanceInOneDayInOneCountry',
};

export const Calendar = ({ className }: Props) => {
  const { t } = useTranslation();
  const { fromYear, toYear } = useTimeRange();

  const dataStatus = useDataStore((store) => store.status);
  const counterShouldShow = usePreferencesStore((store) => store.calendar.counterShouldShow);
  const { shouldShowNumber } = useShouldShowNumber();

  const counterShouldShowFilter = useCounterShouldShowFilter();

  const { title, subtitle } = useMemo((): { title: string; subtitle?: string } => {
    if (!shouldShowNumber) {
      return { title: 'summary.abroad' };
    }

    if (counterShouldShow === 'totalYearsAbroad' && fromYear === toYear) {
      return { title: 'summary.abroad' };
    }

    const isDistance =
      counterShouldShow === 'totalDistance' ||
      counterShouldShow === 'totalDistanceInOneDay' ||
      counterShouldShow === 'totalDistanceInOneDayInOneCountry';
    if (isDistance && counterShouldShowFilter !== 'all') {
      return { title: titleByCountryShouldShow[counterShouldShow], subtitle: counterShouldShowFilter };
    }

    return { title: titleByCountryShouldShow[counterShouldShow] };
  }, [counterShouldShow, counterShouldShowFilter, fromYear, shouldShowNumber, toYear]);

  if (dataStatus !== 'ready') {
    return null;
  }

  return (
    <>
      <div className={cn(classNamesLayoutPx, 'text-center', 'mb-6')}>
        <h2 className="text-2xl text-white font-semibold">
          {t(title)}
          {subtitle && (
            <>
              {': '}
              <span className="text-[#d8da51]">{subtitle}</span>
            </>
          )}
        </h2>
      </div>
      <div className={cn(classNamesLayoutGap, classNamesLayoutPx, classNamesLayoutGrid, className)}>
        {DAYS_GROUPED_BY_MONTHS.map((month) => (
          <Month key={month.monthNumber} month={month} />
        ))}
      </div>
    </>
  );
};

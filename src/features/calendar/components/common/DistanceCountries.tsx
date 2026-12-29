import { useTranslation } from 'react-i18next';

import { useCounterShouldShowFilter } from '@/features/filters/hooks/useCounterShouldShowFilter';
import useFiltersStore from '@/features/filters/stores/useFilterStore';
import { cn } from '@/utils/tailwind';

import type { MonthNumber } from '../../types';

type DistanceCountriesPlace = { place: 'year' } | { place: 'month'; monthNumber: MonthNumber };

type Props = DistanceCountriesPlace & {
  className?: string;
};

export function DistanceCountries({ className, ...props }: Props) {
  const activityType = useCounterShouldShowFilter();

  const { t } = useTranslation();

  const total = useFiltersStore(
    (store) =>
      (props.place === 'month'
        ? store.filtered.summaryByMonth[props.monthNumber]?.totalDistanceByActivityType
        : store.filtered.summary.totalDistanceByActivityType)?.[activityType] || 0,
  );

  return (
    <div
      className={cn(
        'text-left',
        'text-xs text-[#c6c7a7] tracking-wider',
        {
          'text-gray-500': total === 0,
        },
        className,
      )}
    >
      {t('summary.km', { value: Math.round(total) })}
    </div>
  );
}

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import IconTravel from '@/components/icons/IconTravel';
import { useFlagsSimple } from '@/features/filters/hooks/useFlagsSimple';
import useFiltersStore from '@/features/filters/stores/useFilterStore';
import { openSidebar } from '@/features/sidebar/stores/useSidebarStore';
import { EMPTY_ARRAY, EMPTY_OBJECT } from '@/utils/empty';
import { cn } from '@/utils/tailwind';

import { Period } from '../components/calendar/Period';
import type { MonthNumber } from '../types';

type Props = {
  className?: string;
  monthNumber: MonthNumber;
};

const sidebarStyles = cn('rounded-lg', 'p-4', 'bg-black border border-[#2b2b27]');

const getFlagKey = ({ year, countryCode }: { year: number; countryCode: string }) => {
  return `${year}-${countryCode}`;
};

export const SidebarMonth = ({ className, monthNumber }: Props) => {
  const homeCountriesCodes = useFiltersStore((store) => store.activeFilters.homeCountriesCodes || EMPTY_ARRAY);
  const countriesCodes = useFiltersStore(
    (store) => store.filtered.summaryByMonth[monthNumber]?.countriesCodes || EMPTY_ARRAY,
  );
  const countriesCodesByYear = useFiltersStore(
    (store) => store.filtered.summaryByMonth[monthNumber]?.countriesCodesByYear || EMPTY_OBJECT,
  );

  const totalKm = useFiltersStore((store) =>
    Math.round(store.filtered.summaryByMonth[monthNumber]?.totalDistanceByActivityType?.all || 0),
  );
  const maxKmInOneYear = useFiltersStore((store) =>
    Math.round(store.filtered.summaryByMonth[monthNumber]?.maxDistanceInOneYearByActivityType?.all || 0),
  );
  const maxKmInOneDay = useFiltersStore((store) =>
    Math.round(store.filtered.summaryByMonth[monthNumber]?.maxDistanceInOneDayByActivityType?.all || 0),
  );

  const { t } = useTranslation();

  const { flags } = useFlagsSimple(countriesCodesByYear);

  const totalYears = useMemo(() => {
    if (countriesCodesByYear) {
      return Object.values(countriesCodesByYear).reduce((stack: number, countriesCodes) => {
        if (Array.isArray(countriesCodes) && countriesCodes.length > 0) {
          stack = stack + 1;
        }

        return stack;
      }, 0);
    }

    return 0;
  }, [countriesCodesByYear]);

  if (!monthNumber) {
    return null;
  }

  return (
    <>
      <div className={cn('text-center relative', sidebarStyles, className)} data-sidebar="month">
        <h2 className="text-2xl text-white font-semibold mb-6">{t(`month.name.${monthNumber}`)}</h2>
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="inline-flex flex-col gap-2 items-center">
            <IconTravel total={countriesCodes.length} shouldShowAllNumbers />
            <span className="text-[#b3b3a8] text-sm tracking-wider">{t('summary.totalCountries')}</span>
          </div>
          <div className="inline-flex flex-col gap-2 items-center">
            <IconTravel total={totalYears} shouldShowAllNumbers />
            <span className="text-[#b3b3a8] text-sm tracking-wider">{t('summary.totalYearsAbroad')}</span>
          </div>
        </div>

        <div className={cn('flex flex-wrap justify-center gap-3', 'p-2 pb-3')}>
          {flags.map(({ from, to, countryCode }) => (
            <Period
              className="w-14 h-20"
              key={getFlagKey({ year: from, countryCode })}
              from={from}
              to={to}
              countryCode={countryCode}
              shouldShowHomeMarker={homeCountriesCodes.includes(countryCode)}
              onClick={() => openSidebar({ type: 'country', countryCode })}
            />
          ))}
        </div>
      </div>

      <div className={cn('flex flex-col gap-1.5 mt-6 empty:hidden', 'text-center text-[10px]')}>
        {totalKm > 0 && (
          <p>
            {t('summary.totalDistanceInThisMonth')}{' '}
            <span className="text-white tracking-wider">{t('summary.km', { value: totalKm })}</span>
          </p>
        )}
        {maxKmInOneYear > 0 && (
          <p>
            {t('summary.totalDistanceInOneYearInThisMonth')}{' '}
            <span className="text-white tracking-wider">{t('summary.km', { value: maxKmInOneYear })}</span>
          </p>
        )}
        {maxKmInOneDay > 0 && (
          <p>
            {t('summary.totalDistanceInOneDayInThisMonth')}{' '}
            <span className="text-white tracking-wider">{t('summary.km', { value: maxKmInOneDay })}</span>
          </p>
        )}
      </div>
    </>
  );
};

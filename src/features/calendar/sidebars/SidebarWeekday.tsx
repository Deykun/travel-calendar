import { format } from 'date-fns';
import { enGB, pl } from 'date-fns/locale';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import IconTravel from '@/components/icons/IconTravel';
import { useFlagsSimple } from '@/features/filters/hooks/useFlagsSimple';
import useFiltersStore from '@/features/filters/stores/useFilterStore';
import { getYearsAbroad } from '@/features/filters/utils/get-years-abroad';
import { openSidebar } from '@/features/sidebar/stores/useSidebarStore';
import { EMPTY_ARRAY } from '@/utils/empty';
import { cn } from '@/utils/tailwind';
import { capitalize } from '@/utils/text';

import { Period } from '../components/calendar/Period';
import type { WeekdayNumber } from '../types';

type Props = {
  className?: string;
  weekday: WeekdayNumber;
};

const sidebarStyles = cn('rounded-lg', 'p-4', 'bg-black border border-[#2b2b27]');

const getFlagKey = ({ year, countryCode }: { year: number; countryCode: string }) => {
  return `${year}-${countryCode}`;
};

export const SidebarWeekday = ({ className, weekday }: Props) => {
  // Optional chain covers stores persisted before summaryByWeekday existed
  const byYear = useFiltersStore((store) => store.filtered.summaryByWeekday?.[weekday]?.byYear);

  const { t, i18n } = useTranslation();

  const { countriesCodesByYear, totalCountries, totalYears } = useMemo(() => {
    const yearsAbroad = getYearsAbroad(byYear);

    return {
      countriesCodesByYear: Object.fromEntries(
        yearsAbroad.map((year) => [year, Object.keys(byYear?.[year]?.byCountry ?? {})]),
      ),
      totalCountries: Object.keys(byYear?.meta.byCountry ?? {}).length,
      totalYears: yearsAbroad.length,
    };
  }, [byYear]);

  const { flags } = useFlagsSimple(countriesCodesByYear, {
    countriesUnlockedThisDay: byYear?.meta.countriesUnlockedThisDay ?? EMPTY_ARRAY,
  });

  const title = useMemo(() => {
    // 2024-01-01 is Monday
    return capitalize(format(new Date(2024, 0, weekday), 'EEEE', { locale: i18n.language === 'pl' ? pl : enGB }));
  }, [i18n.language, weekday]);

  return (
    <div className={cn('text-center relative', sidebarStyles, className)} data-sidebar="weekday">
      <h2 className="text-2xl text-white font-semibold mb-6">{title}</h2>
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="inline-flex flex-col gap-2 items-center">
          <IconTravel total={totalCountries} shouldShowAllNumbers />
          <span className="text-[#b3b3a8] text-sm tracking-wider">{t('summary.totalCountries')}</span>
        </div>
        <div className="inline-flex flex-col gap-2 items-center">
          <IconTravel total={totalYears} shouldShowAllNumbers />
          <span className="text-[#b3b3a8] text-sm tracking-wider">{t('summary.totalYearsAbroad')}</span>
        </div>
      </div>

      <div className={cn('flex flex-wrap justify-center gap-3', 'p-2 pb-3')}>
        {flags.map(({ from, to, countryCode, wasUnlocked }) => (
          <Period
            className="w-14 h-20"
            key={getFlagKey({ year: from, countryCode })}
            from={from}
            to={to}
            countryCode={countryCode}
            wasUnlocked={wasUnlocked}
            onClick={() => openSidebar({ type: 'country', countryCode })}
          />
        ))}
      </div>
    </div>
  );
};

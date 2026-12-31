import { useTranslation } from 'react-i18next';

import { useShouldShowNumber } from '@/features/preferences/hooks/useShouldShowNumber';
import usePreferencesStore from '@/features/preferences/stores/usePreferencesStore';
import { SCROLL_TARGET, openSidebarFilters } from '@/features/sidebar/stores/useSidebarStore';
import { cn } from '@/utils/tailwind';

import { useCalendarTitle } from '../../hooks/useCalendarTitle';
import type { WeekdayNumber } from '../../types';
import { WeekDay } from './WeekDay';

type Props = {
  className?: string;
};

const WEEKDAYS: WeekdayNumber[] = [1, 2, 3, 4, 5, 6, 7];

export const Week = ({ className = '' }: Props) => {
  const { t } = useTranslation();
  const counterShouldShow = usePreferencesStore((store) => store.calendar.counterShouldShow);
  const { shouldShowNumber } = useShouldShowNumber();
  const { title, subtitle } = useCalendarTitle();

  // Weekdays count days, not years like the calendar title says
  const shouldShowDaysAbroad = shouldShowNumber && counterShouldShow === 'totalYearsAbroad';

  return (
    <article className={cn('p-5 pt-3', 'bg-[#111110]', 'text-center', 'rounded-lg', 'relative hover:z-10', className)}>
      <h2 className={cn('text-2xl text-white', 'font-semibold mb-1')}>{t('week.title')}</h2>
      <p className="text-xs text-[#c6c7a7] tracking-wider mb-4">
        <button
          className="duration-500 rounded-lg hover:bg-[#fffb000d] px-2"
          onClick={() => openSidebarFilters(SCROLL_TARGET.DAY_VALUE)}
          type="button"
        >
          {shouldShowDaysAbroad ? t('summary.totalDaysAbroad') : t(title)}
          {!shouldShowDaysAbroad && subtitle && (
            <>
              {': '}
              <span className="text-[#d8da51]">{subtitle}</span>
            </>
          )}
        </button>
      </p>
      <div className={cn('grid grid-cols-7 gap-x-1.5 gap-y-1')}>
        {WEEKDAYS.map((weekday) => (
          <WeekDay key={weekday} weekday={weekday} />
        ))}
      </div>
    </article>
  );
};

import { format } from 'date-fns';
import { enGB, pl } from 'date-fns/locale';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { WeekdayNumber } from '@/features/calendar/types';
import { cn } from '@/utils/tailwind';

type PropsDatetimeWeekday = {
  className?: string;
  weekday: WeekdayNumber;
  shouldShowFullName?: boolean;
};

export function DatetimeWeekday({ className = '', weekday, shouldShowFullName = false }: PropsDatetimeWeekday) {
  const { i18n } = useTranslation();

  const { labelShort, labelLong } = useMemo(() => {
    // 2024-01-01 is Monday
    const date = new Date(2024, 0, weekday);
    const locale = i18n.language === 'pl' ? pl : enGB;

    return {
      labelShort: format(date, 'EEE', { locale }),
      labelLong: format(date, 'EEEE', { locale }),
    };
  }, [i18n.language, weekday]);

  return (
    <span className={cn('text-sm tracking-wider duration-500', className)}>
      <span className={cn({ '@min-[800px]:hidden': shouldShowFullName })}>{labelShort}</span>
      {shouldShowFullName && <span className="hidden @min-[800px]:inline">{labelLong}</span>}
    </span>
  );
}

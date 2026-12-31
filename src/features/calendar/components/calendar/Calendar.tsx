import { useTranslation } from 'react-i18next';

import useDataStore from '@/features/settings/stores/useDateStore';
import { SCROLL_TARGET, openSidebarFilters } from '@/features/sidebar/stores/useSidebarStore';
import { classNamesLayoutGap, classNamesLayoutGrid, classNamesLayoutPx } from '@/layouts/layout-app';
import { cn } from '@/utils/tailwind';

import { useCalendarTitle } from '../../hooks/useCalendarTitle';
import { DAYS_GROUPED_BY_MONTHS } from '../../utils/get-days';
import { Month } from './Month';
import { Week } from './Week';

type Props = {
  className?: string;
};

export const Calendar = ({ className }: Props) => {
  const { t } = useTranslation();

  const dataStatus = useDataStore((store) => store.status);
  const { title, subtitle } = useCalendarTitle();

  if (dataStatus !== 'ready') {
    return null;
  }

  return (
    <>
      <div className={cn(classNamesLayoutPx, 'text-center', 'mb-6')}>
        <h2 className="text-2xl text-white font-semibold">
          <button
            className="duration-500 rounded-lg hover:bg-[#fffb000d] px-2"
            onClick={() => openSidebarFilters(SCROLL_TARGET.DAY_VALUE)}
            type="button"
          >
            {t(title)}
            {subtitle && (
              <>
                {': '}
                <span className="text-[#d8da51]">{subtitle}</span>
              </>
            )}
          </button>
        </h2>
      </div>
      <div className={cn(classNamesLayoutGap, classNamesLayoutPx, classNamesLayoutGrid, className)}>
        {DAYS_GROUPED_BY_MONTHS.map((month) => (
          <Month key={month.monthNumber} month={month} />
        ))}
        <Week className="col-span-full" />
      </div>
    </>
  );
};

import IconTravel from '@/components/icons/IconTravel';
import { useMaxTotal } from '@/features/filters/hooks/useMaxTotal';
import usePreferencesStore from '@/features/preferences/stores/usePreferencesStore';

type Props = {
  className?: string;
  total: number;
  visualTotal?: number | string;
  hasScale?: boolean;
  shouldShowAllNumbers?: boolean;
};

export const IconTravelForDay = ({ className, total, visualTotal, hasScale = false, shouldShowAllNumbers }: Props) => {
  const shouldCounterUseScale = usePreferencesStore((store) => store.calendar.shouldCounterUseScale);

  const maxTotal = useMaxTotal();

  return (
    <IconTravel
      className={className}
      total={total}
      visualTotal={visualTotal}
      maxTotal={hasScale && shouldCounterUseScale ? maxTotal : undefined}
      shouldShowAllNumbers={shouldShowAllNumbers}
    />
  );
};

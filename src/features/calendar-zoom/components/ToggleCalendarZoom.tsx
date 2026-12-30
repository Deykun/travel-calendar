import { Button } from '@/components/button/Button';
import IconFullscreenOff from '@/components/icons/IconFullscreenOff';
import IconFullscreenOn from '@/components/icons/IconFullscreenOn';

import { toggleZoomMode, useCalendarZoomStore } from '../stores/useCalendarZoomStore';

type Props = {
  className?: string;
};

export const ToggleCalendarZoom = ({ className = '' }: Props) => {
  const isZoomedOut = useCalendarZoomStore((store) => store.zoomMode === 'out');

  return (
    <Button className={className} onClick={toggleZoomMode} variant={isZoomedOut ? 'primary' : 'secondary'}>
      {isZoomedOut ? <IconFullscreenOff /> : <IconFullscreenOn />}
    </Button>
  );
};

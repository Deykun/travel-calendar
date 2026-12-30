import { type PropsWithChildren, useLayoutEffect, useRef } from 'react';

import { cn } from '@/utils/tailwind';

import { useCalendarZoomStore } from '../stores/useCalendarZoomStore';

// Height of the fixed bar rendered by Sidebar (h-18)
const BOTTOM_BAR_HEIGHT = 72;

export const ZoomProvider = ({ children }: PropsWithChildren) => {
  const ref = useRef<HTMLDivElement>(null);
  const isZoomedOut = useCalendarZoomStore((store) => store.zoomMode === 'out');

  useLayoutEffect(() => {
    const element = ref.current;
    const parent = element?.parentElement;
    if (!isZoomedOut || !element || !parent) {
      return;
    }

    const fitToViewport = () => {
      const height = element.offsetHeight;
      if (!height) {
        return;
      }

      const top = element.getBoundingClientRect().top + window.scrollY;
      const availableHeight = window.innerHeight - top - BOTTOM_BAR_HEIGHT;
      const parentStyle = getComputedStyle(parent);
      const availableWidth =
        parent.clientWidth - parseFloat(parentStyle.paddingLeft) - parseFloat(parentStyle.paddingRight);
      const scale = Math.min(1, Math.max(0, availableHeight / height), availableWidth / element.offsetWidth);

      element.style.transform = `scale(${scale})`;
      // Transform doesn't shrink the layout box - pull the content below up by the difference
      element.style.marginBottom = `${height * (scale - 1)}px`;
    };

    fitToViewport();

    const observer = new ResizeObserver(fitToViewport);
    observer.observe(element);
    window.addEventListener('resize', fitToViewport);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', fitToViewport);
      element.style.transform = '';
      element.style.marginBottom = '';
    };
  }, [isZoomedOut]);

  return (
    <div ref={ref} className={cn('origin-top', { 'w-[1600px] ml-[calc(50%-800px)]': isZoomedOut })}>
      {children}
    </div>
  );
};

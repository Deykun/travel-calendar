import type { PropsWithChildren } from 'react';

import usePreferencesStore, { type CalendarMode } from '@/features/preferences/stores/usePreferencesStore';

type Props = {
  mode: CalendarMode;
};

export const ModeVisibility = ({ mode, children }: PropsWithChildren<Props>) => {
  const isActive = usePreferencesStore((store) => store.mode === mode);

  if (!isActive) {
    return null;
  }

  return children;
};

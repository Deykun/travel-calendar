import type { PropsWithChildren } from 'react';

import type { CalendarMode } from '@/features/preferences/stores/usePreferencesStore';

import { useModeVisibility } from '../hooks/useModeVisibility';

type Props = {
  mode: CalendarMode;
};

export const ModeVisibility = ({ mode, children }: PropsWithChildren<Props>) => {
  const isActive = useModeVisibility(mode);

  if (!isActive) {
    return null;
  }

  return children;
};

import { useMemo } from 'react';

import useFiltersStore from '@/features/filters/stores/useFilterStore';
import usePreferencesStore from '@/features/preferences/stores/usePreferencesStore';

export const useShouldShowNumber = () => {
  const mode = useFiltersStore((store) => store.mode);
  const storedShouldShowNumber = usePreferencesStore((store) => store.numbers.shouldShowNumber);

  return useMemo(() => {
    const isSportMode = mode === 'sport';

    return {
      shouldShowNumber: isSportMode || storedShouldShowNumber,
      isDisabled: isSportMode,
    };
  }, [mode, storedShouldShowNumber]);
};

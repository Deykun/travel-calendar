import { useTranslation } from 'react-i18next';

import { Checkbox } from '@/components/checkbox/Checkbox';
import usePreferencesStore, { toggleShouldShowNumber } from '@/features/preferences/stores/usePreferencesStore';
import { Pane } from '@/features/sidebar/components/pane/Pane';
import { cn } from '@/utils/tailwind';

import { SubPaneDayNumber } from './SubPaneDayNumber';
import { SubPaneHighlightChanges } from './SubPaneHighlightChanges';
import { SubPaneOther } from './SubPaneOther';

export function PaneVisibilityNumber() {
  const shouldShowNumber = usePreferencesStore((store) => store.numbers.shouldShowNumber);

  const { t } = useTranslation();

  return (
    <Pane>
      <Pane.Title>{t('preferences.dayNumber')}</Pane.Title>
      <Pane.List>
        <Checkbox isActive={shouldShowNumber} onChange={toggleShouldShowNumber}>
          <div className={cn('flex flex-col gap-1', 'text-wrap')}>{t('preferences.shouldShowNumber')}</div>
        </Checkbox>
      </Pane.List>
      <SubPaneDayNumber subtitleClassName="mt-3" />
      <SubPaneHighlightChanges subtitleClassName="mt-3" />
      <SubPaneOther subtitleClassName="mt-3" />
    </Pane>
  );
}

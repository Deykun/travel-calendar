import { useTranslation } from 'react-i18next';

import { Checkbox } from '@/components/checkbox/Checkbox';
import { ModeVisibility } from '@/features/calendar-mode/components/ModeVisibility';
import { useModeVisibility } from '@/features/calendar-mode/hooks/useModeVisibility';
import { useShouldShowNumber } from '@/features/preferences/hooks/useShouldShowNumber';
import { toggleShouldShowNumber } from '@/features/preferences/stores/usePreferencesStore';
import { Pane } from '@/features/sidebar/components/pane/Pane';
import { SCROLL_TARGET } from '@/features/sidebar/stores/useSidebarStore';
import { cn } from '@/utils/tailwind';

import { SubPaneDayNumber } from './SubPaneDayNumber';
import { SubPaneOther } from './SubPaneOther';

export function PaneVisibilityNumber() {
  const { shouldShowNumber, isDisabled } = useShouldShowNumber();
  const isTravelActive = useModeVisibility('travel');

  const { t } = useTranslation();

  return (
    <Pane id={SCROLL_TARGET.DAY_VALUE}>
      <Pane.Title>{t('preferences.dayNumber')}</Pane.Title>
      <ModeVisibility mode="travel">
        <Pane.Subtitle>{t('preferences.calendarDayNumber')}</Pane.Subtitle>
        <Pane.List>
          <Checkbox
            isActive={shouldShowNumber}
            onChange={() => toggleShouldShowNumber(!shouldShowNumber)}
            isDisabled={isDisabled}
          >
            <div className={cn('flex flex-col gap-1', 'text-wrap')}>{t('preferences.shouldShowNumber')}</div>
          </Checkbox>
        </Pane.List>
      </ModeVisibility>
      <SubPaneDayNumber subtitleClassName={cn({ 'mt-3': isTravelActive })} />
      <SubPaneOther subtitleClassName="mt-3" />
    </Pane>
  );
}

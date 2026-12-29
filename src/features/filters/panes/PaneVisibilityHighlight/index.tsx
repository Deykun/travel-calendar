import { useTranslation } from 'react-i18next';

import { ModeVisibility } from '@/features/calendar-mode/components/ModeVisibility';
import { useModeVisibility } from '@/features/calendar-mode/hooks/useModeVisibility';
import { Pane } from '@/features/sidebar/components/pane/Pane';
import { cn } from '@/utils/tailwind';

import { SubPaneHighlightChanges } from './SubPaneHighlightChanges';
import { SubPaneHighlightNewCountries } from './SubPaneHighlightNewCountries';

export function PaneVisibilityHighlight() {
  const { t } = useTranslation();
  const isTravelActive = useModeVisibility('travel');

  return (
    <Pane>
      <Pane.Title>{t('preferences.highlights')}</Pane.Title>
      <ModeVisibility mode="travel">
        <SubPaneHighlightNewCountries />
      </ModeVisibility>
      <SubPaneHighlightChanges subtitleClassName={cn({ 'mt-3': isTravelActive })} />
    </Pane>
  );
}

import { useTranslation } from 'react-i18next';

import { Pane } from '@/features/sidebar/components/pane/Pane';

import { SubPaneHighlightChanges } from './SubPaneHighlightChanges';
import { SubPaneHighlightNewCountries } from './SubPaneHighlightNewCountries';

export function PaneVisibilityHighlight() {
  const { t } = useTranslation();

  return (
    <Pane>
      <Pane.Title>{t('preferences.highlights')}</Pane.Title>
      <SubPaneHighlightNewCountries />
      <SubPaneHighlightChanges subtitleClassName="mt-3" />
    </Pane>
  );
}

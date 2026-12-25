import { useTranslation } from 'react-i18next';

import { Pane } from '@/features/sidebar/components/pane/Pane';

import { SubPaneFlags } from './SubPaneFlags';
import { SubPaneHighlightNewCountries } from './SubPaneHighlightNewCountries';

export function PaneVisibilityFlag() {
  const { t } = useTranslation();

  return (
    <Pane>
      <Pane.Title>{t('preferences.flags')}</Pane.Title>
      <SubPaneFlags />
      <SubPaneHighlightNewCountries subtitleClassName="mt-3" />
    </Pane>
  );
}

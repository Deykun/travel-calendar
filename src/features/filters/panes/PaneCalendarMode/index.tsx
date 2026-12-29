import { useTranslation } from 'react-i18next';

import { Radiobox } from '@/components/radiobox/Radiobox';
import useFiltersStore, { type CalendarMode, setCalendarMode } from '@/features/filters/stores/useFilterStore';
import useDataStore from '@/features/settings/stores/useDateStore';
import { Pane } from '@/features/sidebar/components/pane/Pane';
import { cn } from '@/utils/tailwind';

const modes: CalendarMode[] = ['travel', 'sport'];

export function PaneCalendarMode() {
  const integrationType = useDataStore((store) => store.integration.type);
  const activeMode = useFiltersStore((store) => store.mode);
  const { t } = useTranslation();

  if (integrationType !== 'activities') {
    return null;
  }

  return (
    <Pane>
      <Pane.Title>{t('preferences.mode.title')}</Pane.Title>
      <Pane.List>
        {modes.map((mode) => (
          <Radiobox key={mode} isActive={activeMode === mode} onChange={() => setCalendarMode(mode)}>
            <div className={cn('flex flex-col gap-1', 'text-wrap')}>
              {t(`preferences.mode.${mode}`)}
              <small className="opacity-75">{t(`preferences.mode.${mode}.tip`)}</small>
            </div>
          </Radiobox>
        ))}
      </Pane.List>
    </Pane>
  );
}

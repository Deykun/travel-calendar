import { useTranslation } from 'react-i18next';

import { Radiobox } from '@/components/radiobox/Radiobox';
import usePreferencesStore, {
  type CalendarMode,
  setCalendarMode,
} from '@/features/preferences/stores/usePreferencesStore';
import { Pane } from '@/features/sidebar/components/pane/Pane';
import { cn } from '@/utils/tailwind';

const modes: CalendarMode[] = ['travel', 'sport'];

export function PaneCalendarMode() {
  const activeMode = usePreferencesStore((store) => store.mode);

  const { t } = useTranslation();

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

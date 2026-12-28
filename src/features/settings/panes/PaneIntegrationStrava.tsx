import { useTranslation } from 'react-i18next';

import IconBulb from '@/components/icons/IconBulb';
import IconStrava from '@/components/icons/IconStrava';
import { Progressbar } from '@/components/progressbar/Progressbar';
import { Pane } from '@/features/sidebar/components/pane/Pane';
import { SCROLL_TARGET } from '@/features/sidebar/stores/useSidebarStore';
import { cn } from '@/utils/tailwind';

import { getDataFromStrava } from '../actions/get-data-from-strava';
import useStravaIntegrationsStore from '../actions/strava/stores/useStravaIntegrationStore';
import { IntegrationLastUpdate } from '../components/IntegrationLastUpdate';
import useDataStore from '../stores/useDateStore';

const STRAVA_EXPORT_URL = 'https://www.strava.com/athlete/delete_your_account';

const handleFiles = (files: File[]) => getDataFromStrava({ files });

export function PaneIntegrationStrava() {
  const integration = useDataStore((store) => store.integration);
  const integrationStatus = useStravaIntegrationsStore((store) => store.status);
  const integrationProgress = useStravaIntegrationsStore((store) => store.progress);

  const isLoading = integrationStatus === 'loading';
  const isInProgress = integrationProgress.state !== 'idle';

  const { t } = useTranslation();

  return (
    <Pane id={SCROLL_TARGET.STRAVA}>
      <Pane.Title className="flex gap-2 items-center">
        <IconStrava className="text-[#d8da51] size-6" /> <span>{t('integration.fromStrava')}</span>
      </Pane.Title>
      <Pane.Subtitle>{t('integration.strava.subtitle')}</Pane.Subtitle>
      <ol
        className={cn(
          'list-decimal pl-4 flex flex-col gap-2',
          'text-[#b3b3a8] text-sm',
          'tracking-wide leading-relaxed',
          '[&_a]:text-[#d8da51] [&_a]:hover:text-[#fcff4e] [&_a]:duration-500',
          '[&_a]:border-b [&_a]:border-white',
        )}
      >
        <li>
          <span
            dangerouslySetInnerHTML={{
              __html: t('integration.strava.step1', {
                link: `<a href="${STRAVA_EXPORT_URL}" target="_blank" rel="noreferrer">${t('integration.strava.step1Link')}</a>`,
              }),
            }}
          />
          <small className="block text-xs opacity-60 mt-2">{t('integration.strava.step1Note')}</small>
        </li>
        <li>{t('integration.strava.step2')}</li>
        <li>{t('integration.strava.step3')}</li>
      </ol>
      <label
        className={cn(
          'mt-2',
          'relative',
          'flex items-center justify-center',
          'w-full min-h-25 p-3',
          'text-xs text-center text-[#b3b3a8]',
          'bg-[#282824] rounded-sm',
          'border-2 border-dashed border-[#b3b3a8]/40',
          'hover:border-[#d8da51] hover:text-white',
          'focus-within:border-[#fcff4e] focus-within:text-white',
          'has-disabled:opacity-45 has-disabled:pointer-events-none',
          'duration-500',
        )}
      >
        {t('integration.strava.dropzone')}
        <input
          // Invisible but covering the whole label: keeps native click + drag-and-drop
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={(event) => (event.target.files ? handleFiles(Array.from(event.target.files)) : undefined)}
          disabled={isLoading}
          accept=".gpx,.fit,.gz,.csv,.zip"
          type="file"
          multiple
        />
      </label>
      {isInProgress && (
        <Progressbar
          key={integrationProgress.startedAt}
          value={integrationProgress.value}
          total={integrationProgress.total}
          // Only parsing starts with startedAt, other phases would get a wrong estimate
          startedAt={integrationProgress.state === 'parsing' ? integrationProgress.startedAt : undefined}
        >
          <span className="shrink-0 text-white">{t(`integration.strava.progress.${integrationProgress.state}`)}</span>
          <span className="min-w-0 truncate text-[#b3b3a8]">{integrationProgress.name}</span>
        </Progressbar>
      )}
      {integration.type === 'activities' && <IntegrationLastUpdate date={integration.lastUpdate} className="mt-2" />}
      <Pane.Footer>
        <h4 className="flex gap-2 mb-1 text-sm text-[white] font-semibold tracking-wide">
          <IconBulb className="size-5 text-[#d8da51]" /> <span>{t('integration.strava.privacyTitle')}</span>
        </h4>
        <ul className="list-disc pl-4 flex flex-col gap-1 text-xs">
          <li>{t('integration.strava.privacyBrowser')}</li>
          <li>{t('integration.strava.privacyLocation')}</li>
          <li>{t('integration.strava.privacyAnalytics')}</li>
        </ul>
      </Pane.Footer>
    </Pane>
  );
}

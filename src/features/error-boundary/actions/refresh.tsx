import { resetFilterStore } from '@/features/filters/stores/useFilterStore';
import { resetPreferencesStore } from '@/features/preferences/stores/usePreferencesStore';
import { removeStravaIndexedDB } from '@/features/settings/database/removeStravaIndexedDB';
import { resetDataStore } from '@/features/settings/stores/useDateStore';

export const refreshStore = async () => {
  resetDataStore();
  resetFilterStore();
  resetPreferencesStore();
  // A failed delete must not block the reset
  await removeStravaIndexedDB().catch(() => {});
};

const WAS_REFRESHED_KEY = 'TRAVEL_CALENDAR_WAS_REFRESHED';

export const forceRefresh = async () => {
  if (sessionStorage.getItem(WAS_REFRESHED_KEY) === 'true') {
    return;
  }

  sessionStorage.setItem(WAS_REFRESHED_KEY, 'true');
  await refreshStore();

  setTimeout(() => {
    location.reload();
  }, 5);
};

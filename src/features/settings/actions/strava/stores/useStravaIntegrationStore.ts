import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export type StravaIntegrationsStoreState = {
  status: 'idle' | 'loading' | 'ready';
  progress: {
    state: 'idle' | 'unzipping' | 'loading-countries-border' | 'parsing' | 'formatting';
    name: string;
    value: number;
    // 1 when unknown
    total: number;
    processed: number;
    rejected: number;
    startedAt: number;
  };
};

const emptyStore: StravaIntegrationsStoreState = {
  status: 'idle',
  progress: {
    state: 'idle',
    name: '',
    value: 0,
    total: 1,
    processed: 0,
    rejected: 0,
    startedAt: 0,
  },
};

export const useStravaIntegrationsStore = create<StravaIntegrationsStoreState>()(
  devtools(
    () => ({
      ...emptyStore,
    }),
    { name: 'stravaIntegrationsStore' },
  ),
);

export const resetStravaIntegrationsStore = () => {
  useStravaIntegrationsStore.setState({
    ...emptyStore,
  });
};

export const stravaStartLoading = (params: { total: number }) => {
  useStravaIntegrationsStore.setState(() => ({
    status: 'loading',
    progress: {
      ...emptyStore.progress,
      state: 'parsing',
      total: params.total,
      startedAt: Date.now(),
    },
  }));
};

export const stravaEndLoading = () => {
  useStravaIntegrationsStore.setState((state) => ({
    status: 'ready',
    progress: {
      ...state.progress,
      state: 'idle',
      rejected: state.progress.total - state.progress.processed,
    },
  }));
};

export const stravaAddFile = (type: 'processed' | 'rejected') => {
  useStravaIntegrationsStore.setState((state) => ({
    progress: {
      ...state.progress,
      [type]: state.progress[type] + 1,
      value: state.progress.value + 1,
    },
  }));
};

export const stravaSetProgress = (progress: Partial<StravaIntegrationsStoreState['progress']>) => {
  useStravaIntegrationsStore.setState((state) => ({
    progress: {
      ...state.progress,
      ...progress,
    },
  }));
};

export default useStravaIntegrationsStore;

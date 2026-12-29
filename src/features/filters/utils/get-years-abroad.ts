import type { SummaryDay } from '../stores/useFilterStore';

export const getYearsAbroad = (byYear: SummaryDay['byYear'] | undefined) =>
  Object.keys(byYear ?? {}).filter((year) => year !== 'meta') as `${number}`[];

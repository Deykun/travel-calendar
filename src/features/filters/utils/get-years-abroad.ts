import type { SummaryDay, SummaryWeekday } from '../stores/useFilterStore';

export const getYearsAbroad = (byYear: SummaryDay['byYear'] | SummaryWeekday['byYear'] | undefined) =>
  Object.keys(byYear ?? {}).filter((year) => year !== 'meta') as `${number}`[];

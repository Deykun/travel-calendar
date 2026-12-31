export type MonthNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

// ISO, 1 is Monday, 7 is Sunday
export type WeekdayNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type MonthMetadata = {
  monthNumber: MonthNumber;
  name: string;
  days: number[];
};

import { describe, expect, it } from 'vitest';

import { getDayValueFromKm, getShortKmLabel, setMaxDistanceByActivity } from './distance';

describe('getDayValueFromKm', () => {
  it('returns 0 without distance', () => {
    expect(getDayValueFromKm(0)).toBe(0);
  });

  it('counts any distance as at least 1', () => {
    expect(getDayValueFromKm(0.2)).toBe(1);
    expect(getDayValueFromKm(1.4)).toBe(1);
  });

  it('rounds to whole km', () => {
    expect(getDayValueFromKm(12.5)).toBe(13);
    expect(getDayValueFromKm(340.123)).toBe(340);
  });
});

describe('getShortKmLabel', () => {
  it('marks distance below 1 km', () => {
    expect(getShortKmLabel(0.2)).toBe('<1');
  });

  it('rounds to whole km', () => {
    expect(getShortKmLabel(0.5)).toBe('1');
    expect(getShortKmLabel(12.345)).toBe('12');
    expect(getShortKmLabel(999.4)).toBe('999');
  });

  it('shortens thousands with one decimal', () => {
    expect(getShortKmLabel(999.6)).toBe('1k');
    expect(getShortKmLabel(2400)).toBe('2.4k');
    expect(getShortKmLabel(13000)).toBe('13k');
    expect(getShortKmLabel(13849)).toBe('13.8k');
    expect(getShortKmLabel(15750)).toBe('15.8k');
  });

  it('drops the decimal from 100k', () => {
    expect(getShortKmLabel(99949)).toBe('99.9k');
    expect(getShortKmLabel(99950)).toBe('100k');
    expect(getShortKmLabel(100400)).toBe('100k');
    expect(getShortKmLabel(123600)).toBe('124k');
  });
});

describe('setMaxDistanceByActivity', () => {
  it('keeps the highest km of each activity type', () => {
    const max = { all: 30, ride: 30 };

    setMaxDistanceByActivity(max, { all: 25, ride: 10, run: 15 });

    expect(max).toEqual({ all: 30, ride: 30, run: 15 });
  });

  it('replaces lower km', () => {
    const max = { all: 0 };

    setMaxDistanceByActivity(max, { all: 42.195, run: 42.195 });

    expect(max).toEqual({ all: 42.195, run: 42.195 });
  });
});

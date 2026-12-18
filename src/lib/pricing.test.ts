import { describe, expect, it } from 'vitest';
import { findPriceMatch, isOutlier, median, priceStats, quantile } from './pricing';
import type { PriceItem } from '../types';

const item = (prices: number[]): PriceItem => ({
  id: 'p',
  item: 'Yellow Garri (1 Full Painter Bucket)',
  unit: '4kg Painter',
  observations: prices.map((price, i) => ({ price, at: new Date(2026, 0, 1, i).toISOString(), zone: `Z${i}` }))
});

describe('quantile / median', () => {
  it('interpolates', () => {
    expect(quantile([1, 2, 3, 4], 0.5)).toBe(2.5);
    expect(median([5, 1, 3])).toBe(3);
    expect(quantile([], 0.5)).toBe(0);
  });
});

describe('priceStats', () => {
  it('uses the interquartile range so one wild quote does not skew it', () => {
    const s = priceStats(item([3400, 3450, 3500, 3400, 3450, 3500, 3400, 9000]));
    expect(s.high).toBeLessThan(4000);
    expect(s.low).toBeGreaterThanOrEqual(3300);
  });

  it('detects rising and dropping trends', () => {
    expect(priceStats(item([4000, 4000, 4000, 4600, 4700, 4800])).trend).toBe('Rising');
    expect(priceStats(item([4000, 4000, 4000, 3500, 3400, 3500])).trend).toBe('Dropped');
    expect(priceStats(item([4000, 4020, 3990, 4010, 4000, 4000])).trend).toBe('Stable');
  });

  it('reports the latest zone and count, and a series per report', () => {
    const s = priceStats(item([1000, 1100, 1200]));
    expect(s.reports).toBe(3);
    expect(s.lastZone).toBe('Z2');
    expect(s.series).toHaveLength(3);
  });

  it('gives a usable band for a single report', () => {
    const s = priceStats(item([3000]));
    expect(s.low).toBeLessThan(3000);
    expect(s.high).toBeGreaterThan(3000);
    expect(s.trend).toBe('Stable');
  });

  it('handles an empty item', () => {
    expect(priceStats(item([])).reports).toBe(0);
  });
});

describe('isOutlier', () => {
  it('flags an extra zero', () => {
    const it = item([3400, 3500, 3450, 3500]);
    expect(isOutlier(it, 34000)).toBe(true);
    expect(isOutlier(it, 3600)).toBe(false);
  });
});

describe('findPriceMatch', () => {
  it('matches free text to a tracked item', () => {
    expect(findPriceMatch([item([1])], 'yellow garri')?.id).toBe('p');
    expect(findPriceMatch([item([1])], 'laptop charger')).toBeUndefined();
  });
});

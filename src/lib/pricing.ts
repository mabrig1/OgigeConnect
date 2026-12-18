import type { PriceItem, PriceObservation, Trend } from '../types';

/** Reports considered for the "fair range" (most recent first). */
export const RANGE_WINDOW = 12;
/** Relative change between the recent and previous median that counts as a trend. */
export const TREND_THRESHOLD = 0.03;

export function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

export const median = (values: number[]): number =>
  quantile([...values].sort((a, b) => a - b), 0.5);

const roundTo50 = (n: number) => Math.round(n / 50) * 50;

function byTime(obs: PriceObservation[]): PriceObservation[] {
  return [...obs].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
}

export interface PriceStats {
  low: number;
  high: number;
  median: number;
  trend: Trend;
  changePct: number;
  reports: number;
  lastAt: string | null;
  lastZone: string;
  /** rolling median after each report, oldest first (for sparklines) */
  series: number[];
}

/**
 * Fair bargaining range = interquartile range of the most recent reports, so a
 * single wild quote can't drag the range. Trend compares the median of the
 * recent half of the window with the half before it.
 */
export function priceStats(item: PriceItem): PriceStats {
  const ordered = byTime(item.observations);
  const n = ordered.length;
  if (n === 0) {
    return { low: 0, high: 0, median: 0, trend: 'Stable', changePct: 0, reports: 0, lastAt: null, lastZone: '', series: [] };
  }
  const recent = ordered.slice(-RANGE_WINDOW).map((o) => o.price).sort((a, b) => a - b);
  let low = quantile(recent, 0.25);
  let high = quantile(recent, 0.75);
  const mid = quantile(recent, 0.5);
  if (high - low < mid * 0.04) {
    // too few / too uniform reports: show a +/-3% band so the range is usable
    low = Math.min(low, mid * 0.97);
    high = Math.max(high, mid * 1.03);
  }

  const half = Math.max(1, Math.min(6, Math.floor(n / 2)));
  const recentHalf = ordered.slice(-half).map((o) => o.price);
  const prevHalf = ordered.slice(-half * 2, -half).map((o) => o.price);
  let changePct = 0;
  let trend: Trend = 'Stable';
  if (prevHalf.length > 0) {
    const prev = median(prevHalf);
    changePct = prev ? (median(recentHalf) - prev) / prev : 0;
    if (changePct > TREND_THRESHOLD) trend = 'Rising';
    else if (changePct < -TREND_THRESHOLD) trend = 'Dropped';
  }

  const series = ordered.map((_, i) => median(ordered.slice(Math.max(0, i - 4), i + 1).map((o) => o.price)));
  const last = ordered[n - 1];

  return {
    low: roundTo50(low),
    high: Math.max(roundTo50(high), roundTo50(low) + 50),
    median: roundTo50(mid),
    trend,
    changePct,
    reports: n,
    lastAt: last.at,
    lastZone: last.zone,
    series
  };
}

/** A report wildly away from the current median is likely a typo (e.g. extra zero). */
export function isOutlier(item: PriceItem, price: number): boolean {
  if (item.observations.length < 3) return false;
  const m = median(item.observations.slice(-RANGE_WINDOW).map((o) => o.price));
  return price > m * 2.5 || price < m / 2.5;
}

/** Fuzzy match a free-text shopping item to a tracked price item. */
export function findPriceMatch(prices: PriceItem[], name: string): PriceItem | undefined {
  const words = name.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2);
  if (words.length === 0) return undefined;
  let best: { item: PriceItem; score: number } | undefined;
  for (const p of prices) {
    const hay = `${p.item} ${p.unit}`.toLowerCase();
    const score = words.filter((w) => hay.includes(w)).length / words.length;
    if (score >= 0.5 && (!best || score > best.score)) best = { item: p, score };
  }
  return best?.item;
}

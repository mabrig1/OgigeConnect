import { describe, expect, it } from 'vitest';
import { closesIn, formatNaira, timeAgo } from './format';
import { normaliseNgPhone, toWhatsApp } from './phone';
import { poolMath } from './pools';
import { filterTraders, scoreTrader } from './search';
import { INITIAL_TRADERS, seedPools } from '../data/seed';

describe('format', () => {
  it('formats naira', () => {
    expect(formatNaira(9150)).toBe('₦9,150');
    expect(formatNaira('abc')).toBe('₦0');
  });
  it('relative times', () => {
    const now = Date.parse('2026-01-01T12:00:00Z');
    expect(timeAgo('2026-01-01T11:59:40Z', now)).toBe('Just now');
    expect(timeAgo('2026-01-01T11:15:00Z', now)).toBe('45 mins ago');
    expect(timeAgo('2026-01-01T09:00:00Z', now)).toBe('3 hours ago');
    expect(timeAgo('2025-12-31T09:00:00Z', now)).toBe('Yesterday');
  });
  it('countdowns', () => {
    const now = Date.parse('2026-01-01T12:00:00Z');
    expect(closesIn('2026-01-01T13:30:00Z', now)).toEqual({ label: 'Closes in 1h 30m', closed: false, urgent: true });
    expect(closesIn('2026-01-01T11:00:00Z', now).closed).toBe(true);
    expect(closesIn('2026-01-03T13:00:00Z', now).label).toBe('Closes in 2d 1h');
  });
});

describe('phone', () => {
  it('normalises Nigerian numbers', () => {
    expect(normaliseNgPhone('0803 412 8901')).toBe('08034128901');
    expect(normaliseNgPhone('+234 803 412 8901')).toBe('08034128901');
    expect(normaliseNgPhone('8034128901')).toBe('08034128901');
    expect(normaliseNgPhone('12345')).toBeNull();
    expect(toWhatsApp('08034128901')).toBe('2348034128901');
  });
});

describe('poolMath', () => {
  it('derives slots, savings and joinability from participants', () => {
    const now = Date.now();
    const [rice] = seedPools(now);
    const m = poolMath(rice, now);
    expect(m.filled).toBe(3);
    expect(m.slotsLeft).toBe(2);
    expect(m.perSlotTotal).toBe(15500 + 400);
    expect(m.savingsPerStudent).toBe(18500 - 15500);
    expect(m.canJoin).toBe(true);
    expect(poolMath({ ...rice, closesAt: new Date(now - 1000).toISOString() }, now).canJoin).toBe(false);
    expect(poolMath({ ...rice, participants: ['a', 'b', 'c', 'd', 'e'] }, now).isFull).toBe(true);
  });
});

describe('trader search', () => {
  it('requires every term to match and ranks name hits first', () => {
    const t = INITIAL_TRADERS[0];
    expect(scoreTrader(t, 'garri')).toBeGreaterThan(0);
    expect(scoreTrader(t, 'garri laptop')).toBe(0);
    const res = filterTraders(INITIAL_TRADERS, { query: 'phone', category: 'All', favoritesOnly: false, favorites: [], sort: 'relevance' });
    expect(res[0].category).toBe('Phone Repair');
  });
  it('filters favourites and sorts by rating', () => {
    const res = filterTraders(INITIAL_TRADERS, { query: '', category: 'All', favoritesOnly: true, favorites: ['tr-2', 'tr-4'], sort: 'rating' });
    expect(res.map((t) => t.id)).toEqual(['tr-4', 'tr-2']);
  });
});

import { describe, expect, it } from 'vitest';
import { createSeedData } from '../data/seed';
import type { Order } from '../types';
import { loadAppData, migrateV1, STORAGE_KEY } from './migrate';
import { canCancel, reducer, refundFor } from './reducer';

class MemoryStorage implements Storage {
  private m = new Map<string, string>();
  get length() { return this.m.size; }
  clear() { this.m.clear(); }
  getItem(k: string) { return this.m.get(k) ?? null; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  removeItem(k: string) { this.m.delete(k); }
  setItem(k: string, v: string) { this.m.set(k, v); }
}

const order = (over: Partial<Order> = {}): Order => ({
  id: 'BAG-1',
  type: 'sharebag',
  title: 't',
  itemsSummary: 's',
  totalLocked: 1000,
  deliveryZone: 'z',
  runnerName: 'r',
  pin: '1234',
  step: 0,
  status: 'active',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...over
});

describe('reducer: share-bag pools', () => {
  it('joining the last slot moves every slot holder to bargaining', () => {
    let s = createSeedData();
    const pool = s.pools[1]; // 4 of 5 filled
    s = reducer(s, { type: 'placeOrder', order: order({ id: 'BAG-A', poolId: pool.id }) });
    s = reducer(s, { type: 'joinPool', poolId: pool.id, participant: 'Me (Okpara)', order: order({ id: 'BAG-B', poolId: pool.id, participant: 'Me (Okpara)' }) });
    expect(s.pools[1].participants).toHaveLength(5);
    expect(s.orders.filter((o) => o.poolId === pool.id).every((o) => o.step === 1)).toBe(true);
  });

  it('refuses to overfill a pool', () => {
    let s = createSeedData();
    const pool = s.pools[1];
    s = reducer(s, { type: 'joinPool', poolId: pool.id, participant: 'A', order: order({ id: 'X1', poolId: pool.id }) });
    const before = s;
    s = reducer(s, { type: 'joinPool', poolId: pool.id, participant: 'B', order: order({ id: 'X2', poolId: pool.id }) });
    expect(s).toBe(before);
  });

  it('leaving a pool frees the slot and cancels the order', () => {
    let s = createSeedData();
    const pool = s.pools[0];
    s = reducer(s, { type: 'joinPool', poolId: pool.id, participant: 'Me (Lodge)', order: order({ poolId: pool.id, participant: 'Me (Lodge)' }) });
    expect(canCancel(s.orders[0], s.pools)).toBe(true);
    s = reducer(s, { type: 'cancelOrder', id: 'BAG-1', now: new Date().toISOString() });
    expect(s.pools[0].participants).not.toContain('Me (Lodge)');
    expect(s.orders[0].status).toBe('cancelled');
  });
});

describe('reducer: runner escrow', () => {
  it('records actual spend at the receipt step and refunds the difference', () => {
    let s = createSeedData();
    s = reducer(s, { type: 'placeOrder', order: order({ id: 'ORD-1', type: 'runner', goodsCap: 8000, totalLocked: 9500 }) });
    expect(canCancel(s.orders[0], s.pools)).toBe(true);
    s = reducer(s, { type: 'advanceOrder', id: 'ORD-1', now: 'n1' });
    expect(canCancel(s.orders[0], s.pools)).toBe(false);
    s = reducer(s, { type: 'advanceOrder', id: 'ORD-1', now: 'n2', actualSpend: 7200 });
    expect(s.orders[0].actualSpend).toBe(7200);
    expect(refundFor(s.orders[0])).toBe(800);
    s = reducer(s, { type: 'advanceOrder', id: 'ORD-1', now: 'n3' });
    s = reducer(s, { type: 'advanceOrder', id: 'ORD-1', now: 'n4' }); // capped before release
    expect(s.orders[0].step).toBe(3);
    s = reducer(s, { type: 'releaseOrder', id: 'ORD-1', now: 'n5' });
    expect(s.orders[0]).toMatchObject({ step: 4, status: 'released' });
  });
});

describe('persistence & migration', () => {
  it('migrates data saved by the v1 prototype', () => {
    const st = new MemoryStorage();
    st.setItem('ogige_orders_v1', JSON.stringify([{ id: 'ORD-1', type: 'runner', title: 'x', itemsSummary: 'y', totalLocked: 5000, deliveryZone: 'z', runnerName: 'r', pin: '1111', step: 4, createdAt: 'Just now', hasVoiceNote: true }]));
    st.setItem('ogige_prices_v1', JSON.stringify([{ id: 'pr-1', item: 'Garri', unit: 'Painter', low: 3000, high: 3600, zone: 'Gate B' }]));
    const d = migrateV1(st)!;
    expect(d.orders[0]).toMatchObject({ status: 'released', voiceNote: { durationSec: 0 } });
    expect(d.prices[0].observations).toHaveLength(3);
    expect(d.traders.length).toBeGreaterThan(0);

    const loaded = loadAppData(st);
    expect(loaded.orders[0].id).toBe('ORD-1');
    expect(st.getItem('ogige_orders_v1')).toBeNull();
  });

  it('falls back to seed data on corrupt storage', () => {
    const st = new MemoryStorage();
    st.setItem(STORAGE_KEY, '{not json');
    expect(loadAppData(st).version).toBe(2);
  });
});

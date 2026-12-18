import { createSeedData, INITIAL_TRADERS } from '../data/seed';
import type { AppData, Cluster, Order, Pool, PriceItem, Trader } from '../types';

export const STORAGE_KEY = 'ogigeconnect_data_v2';
const V1_KEYS = ['ogige_traders_v1', 'ogige_pools_v1', 'ogige_prices_v1', 'ogige_orders_v1'] as const;

type Json = Record<string, unknown>;

function readJson<T>(storage: Storage, key: string): T | null {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

const num = (v: unknown, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
const str = (v: unknown, fallback = '') => (typeof v === 'string' ? v : fallback);

/** Converts data saved by the original single-file prototype (v1 keys) into the v2 shape. */
export function migrateV1(storage: Storage, now = Date.now()): AppData | null {
  const v1Traders = readJson<Json[]>(storage, V1_KEYS[0]);
  const v1Pools = readJson<Json[]>(storage, V1_KEYS[1]);
  const v1Prices = readJson<Json[]>(storage, V1_KEYS[2]);
  const v1Orders = readJson<Json[]>(storage, V1_KEYS[3]);
  if (!v1Traders && !v1Pools && !v1Prices && !v1Orders) return null;

  const seed = createSeedData(now);
  const seedIds = new Set(INITIAL_TRADERS.map((t) => t.id));
  const iso = (agoMin: number) => new Date(now - agoMin * 60_000).toISOString();

  const traders: Trader[] = v1Traders
    ? v1Traders.map((t) => ({
        ...(t as unknown as Trader),
        specialties: Array.isArray(t.specialties) ? (t.specialties as string[]) : [],
        userAdded: !seedIds.has(str(t.id))
      }))
    : seed.traders;

  const pools: Pool[] = v1Pools
    ? v1Pools.map((p) => ({
        id: str(p.id),
        title: str(p.title),
        cluster: str(p.cluster, 'Hilltop') as Cluster,
        wholesaleTotal: num(p.wholesaleTotal),
        retailEquivalent: num(p.retailEquivalent),
        totalSlots: num(p.totalSlots, 5),
        deliveryPerSlot: num(p.deliveryPerSlot, 400),
        closesAt: new Date(now + 24 * 3_600_000).toISOString(),
        supplier: str(p.supplier, 'Verified Ogige Wholesale Line'),
        participants: Array.isArray(p.participants) ? (p.participants as string[]) : []
      }))
    : seed.pools;

  const prices: PriceItem[] = v1Prices
    ? v1Prices.map((p) => {
        const low = num(p.low);
        const high = num(p.high, low);
        const zone = str(p.zone, 'Relocated Ogige Zone');
        return {
          id: str(p.id),
          item: str(p.item),
          unit: str(p.unit, 'Standard Market Unit'),
          observations: [
            { price: low, at: iso(180), zone },
            { price: Math.round((low + high) / 2), at: iso(120), zone },
            { price: high, at: iso(60), zone }
          ]
        };
      })
    : seed.prices;

  const orders: Order[] = v1Orders
    ? v1Orders.map((o, i) => {
        const step = Math.min(4, num(o.step));
        const at = iso(30 + i * 30);
        return {
          id: str(o.id),
          type: o.type === 'sharebag' ? 'sharebag' : 'runner',
          title: str(o.title),
          itemsSummary: str(o.itemsSummary),
          notes: typeof o.notes === 'string' ? o.notes : undefined,
          totalLocked: num(o.totalLocked),
          goodsCap: typeof o.goodsCap === 'number' ? o.goodsCap : undefined,
          feesTotal: typeof o.feesTotal === 'number' ? o.feesTotal : undefined,
          deliveryZone: str(o.deliveryZone),
          runnerName: str(o.runnerName),
          pin: str(o.pin, '0000'),
          step,
          status: step >= 4 ? 'released' : 'active',
          createdAt: at,
          updatedAt: at,
          voiceNote: o.hasVoiceNote ? { durationSec: 0 } : null
        } satisfies Order;
      })
    : seed.orders;

  return { version: 2, traders, pools, prices, orders, favorites: [] };
}

export function isAppData(v: unknown): v is AppData {
  const d = v as AppData;
  return (
    !!d &&
    d.version === 2 &&
    Array.isArray(d.traders) &&
    Array.isArray(d.pools) &&
    Array.isArray(d.prices) &&
    Array.isArray(d.orders) &&
    Array.isArray(d.favorites)
  );
}

export function loadAppData(storage: Storage | undefined = globalThis.localStorage): AppData {
  if (!storage) return createSeedData();
  const saved = readJson<unknown>(storage, STORAGE_KEY);
  if (isAppData(saved)) return saved;
  const migrated = migrateV1(storage);
  if (migrated) {
    V1_KEYS.forEach((k) => storage.removeItem(k));
    return migrated;
  }
  return createSeedData();
}

export function saveAppData(data: AppData, storage: Storage | undefined = globalThis.localStorage): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false; // quota exceeded (e.g. many voice notes) — keep running in memory
  }
}

import { createSeedData, FINAL_STEP } from '../data/seed';
import type { AppData, Order, Pool, PriceItem, PriceObservation, Trader } from '../types';

export type Action =
  | { type: 'addTrader'; trader: Trader }
  | { type: 'removeTrader'; id: string }
  | { type: 'toggleFavorite'; id: string }
  | { type: 'placeOrder'; order: Order }
  | { type: 'joinPool'; poolId: string; participant: string; order: Order }
  | { type: 'createPool'; pool: Pool; order: Order }
  | { type: 'reportPrice'; priceId: string; observation: PriceObservation }
  | { type: 'addPriceItem'; item: PriceItem }
  | { type: 'advanceOrder'; id: string; now: string; actualSpend?: number }
  | { type: 'releaseOrder'; id: string; now: string }
  | { type: 'cancelOrder'; id: string; now: string }
  | { type: 'clearFinished' }
  | { type: 'reset'; data?: AppData };

/** Runner orders can be cancelled before bargaining starts; share-bag slots until the pool fills. */
export function canCancel(order: Order, pools: Pool[]): boolean {
  if (order.status !== 'active') return false;
  if (order.type === 'runner') return order.step === 0;
  const pool = pools.find((p) => p.id === order.poolId);
  return !!pool && order.step === 0 && pool.participants.length < pool.totalSlots;
}

export function refundFor(order: Order): number {
  if (order.type !== 'runner' || order.goodsCap == null || order.actualSpend == null) return 0;
  return Math.max(0, order.goodsCap - order.actualSpend);
}

const patchOrder = (orders: Order[], id: string, fn: (o: Order) => Order) =>
  orders.map((o) => (o.id === id ? fn(o) : o));

export function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case 'addTrader':
      return { ...state, traders: [action.trader, ...state.traders] };

    case 'removeTrader':
      return {
        ...state,
        traders: state.traders.filter((t) => t.id !== action.id),
        favorites: state.favorites.filter((f) => f !== action.id)
      };

    case 'toggleFavorite':
      return {
        ...state,
        favorites: state.favorites.includes(action.id)
          ? state.favorites.filter((f) => f !== action.id)
          : [...state.favorites, action.id]
      };

    case 'placeOrder':
      return { ...state, orders: [action.order, ...state.orders] };

    case 'joinPool': {
      const pool = state.pools.find((p) => p.id === action.poolId);
      if (!pool || pool.participants.length >= pool.totalSlots) return state;
      const participants = [...pool.participants, action.participant];
      const nowFull = participants.length >= pool.totalSlots;
      const pools = state.pools.map((p) => (p.id === pool.id ? { ...p, participants } : p));
      let orders = [action.order, ...state.orders];
      if (nowFull) {
        // pool complete: every slot holder's order moves on to bargaining
        orders = orders.map((o) =>
          o.poolId === pool.id && o.status === 'active' && o.step === 0
            ? { ...o, step: 1, updatedAt: action.order.createdAt }
            : o
        );
      }
      return { ...state, pools, orders };
    }

    case 'createPool':
      return { ...state, pools: [action.pool, ...state.pools], orders: [action.order, ...state.orders] };

    case 'reportPrice':
      return {
        ...state,
        prices: state.prices.map((p) =>
          p.id === action.priceId ? { ...p, observations: [...p.observations, action.observation].slice(-60) } : p
        )
      };

    case 'addPriceItem':
      return { ...state, prices: [action.item, ...state.prices] };

    case 'advanceOrder':
      return {
        ...state,
        orders: patchOrder(state.orders, action.id, (o) => {
          if (o.status !== 'active' || o.step >= FINAL_STEP - 1) return o;
          const step = o.step + 1;
          return {
            ...o,
            step,
            updatedAt: action.now,
            actualSpend: step === 2 && o.actualSpend == null ? action.actualSpend : o.actualSpend
          };
        })
      };

    case 'releaseOrder':
      return {
        ...state,
        orders: patchOrder(state.orders, action.id, (o) =>
          o.status === 'active' ? { ...o, step: FINAL_STEP, status: 'released', updatedAt: action.now } : o
        )
      };

    case 'cancelOrder': {
      const order = state.orders.find((o) => o.id === action.id);
      if (!order || !canCancel(order, state.pools)) return state;
      let pools = state.pools;
      if (order.type === 'sharebag' && order.poolId) {
        const tag = order.participant;
        pools = state.pools.map((p) => {
          if (p.id !== order.poolId) return p;
          const idx = tag ? p.participants.lastIndexOf(tag) : -1;
          const participants = [...p.participants];
          participants.splice(idx >= 0 ? idx : participants.length - 1, 1);
          return { ...p, participants };
        });
      }
      return {
        ...state,
        pools,
        orders: patchOrder(state.orders, action.id, (o) => ({ ...o, status: 'cancelled', updatedAt: action.now }))
      };
    }

    case 'clearFinished':
      return { ...state, orders: state.orders.filter((o) => o.status === 'active') };

    case 'reset':
      return action.data ?? createSeedData();
  }
}

import type { Pool } from '../types';
import { closesIn } from './format';

export function poolMath(pool: Pool, now = Date.now()) {
  const filled = pool.participants.length;
  const perSlotWholesale = Math.round(pool.wholesaleTotal / pool.totalSlots);
  const perSlotRetail = Math.round(pool.retailEquivalent / pool.totalSlots);
  const savingsPerStudent = Math.max(0, perSlotRetail - perSlotWholesale);
  const savingsPct = perSlotRetail ? Math.round((savingsPerStudent / perSlotRetail) * 100) : 0;
  const slotsLeft = Math.max(0, pool.totalSlots - filled);
  const isFull = slotsLeft === 0;
  const deadline = closesIn(pool.closesAt, now);
  return {
    filled,
    perSlotWholesale,
    perSlotRetail,
    perSlotTotal: perSlotWholesale + pool.deliveryPerSlot,
    savingsPerStudent,
    savingsPct,
    slotsLeft,
    isFull,
    progressPct: Math.min(100, Math.round((filled / pool.totalSlots) * 100)),
    deadline,
    canJoin: !isFull && !deadline.closed
  };
}

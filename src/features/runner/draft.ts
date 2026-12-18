import { useEffect, useState } from 'react';
import type { ShoppingItem } from '../../types';

export interface RunnerDraft {
  vendor: { id: string; name: string; newLocation: string } | null;
  items: ShoppingItem[];
  notes: string;
  /** null = automatic (items total + buffer) */
  budgetCap: number | null;
  zoneId: string;
  runnerId: string;
}

const KEY = 'ogigeconnect_runner_draft_v1';

export const DEFAULT_NOTES =
  'Please buy dry, crunchy yellow garri—not sour one. Snap the digital scale if buying meat or gas.';

export const defaultDraft = (): RunnerDraft => ({
  vendor: null,
  items: [
    { id: 'it-1', name: 'Yellow Garri', qty: '1 Painter Bucket', targetPrice: 3400 },
    { id: 'it-2', name: 'Nsukka Yellow Pepper & Fresh Tomatoes', qty: 'Half Small Basket', targetPrice: 2500 }
  ],
  notes: DEFAULT_NOTES,
  budgetCap: null,
  zoneId: 'hilltop',
  runnerId: 'run-2'
});

/** Automatic goods cap: items total plus a 10% bargaining buffer, rounded up to ₦500. */
export const autoBudget = (itemsTotal: number): number => Math.ceil((itemsTotal * 1.1) / 500) * 500;

export function useRunnerDraft() {
  const [draft, setDraft] = useState<RunnerDraft>(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return { ...defaultDraft(), ...JSON.parse(raw) };
    } catch {
      /* fall through */
    }
    return defaultDraft();
  });
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(draft));
    } catch {
      /* ignore */
    }
  }, [draft]);
  return [draft, setDraft] as const;
}

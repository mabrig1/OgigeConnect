import { useState, type FormEvent } from 'react';
import { Modal } from '../../components/Modal';
import { Input, Label, Select } from '../../components/Field';
import { CLUSTERS, POOL_DELIVERY_PER_SLOT } from '../../data/seed';
import { formatNaira } from '../../lib/format';
import { generatePin, shortCode, uid } from '../../lib/ids';
import { useStore, useToast } from '../../state/store';
import type { Cluster } from '../../types';

const empty = { title: '', cluster: 'Hilltop' as Cluster, wholesaleTotal: '', retailEquivalent: '', totalSlots: '5', hostName: '', closesInHours: '24', supplier: '' };

export function StartPoolModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const { data, dispatch } = useStore();
  const { notify } = useToast();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState<string | null>(null);
  const set = (patch: Partial<typeof empty>) => setForm((f) => ({ ...f, ...patch }));

  const wholesale = Number(form.wholesaleTotal) || 0;
  const slots = Math.max(2, Math.min(10, Math.round(Number(form.totalSlots) || 5)));
  const perSlot = wholesale ? Math.round(wholesale / slots) + POOL_DELIVERY_PER_SLOT : 0;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || wholesale < 4000) {
      setError('Enter a clear bulk item title and a valid wholesale price (min ₦4,000).');
      return;
    }
    const retail = Number(form.retailEquivalent) || Math.round(wholesale * 1.2);
    if (retail < wholesale) {
      setError('Retail total should be higher than the wholesale price — otherwise there is no saving.');
      return;
    }
    if (!form.hostName.trim()) {
      setError('Add your name & lodge so neighbours know who is hosting.');
      return;
    }
    const host = form.hostName.trim();
    const hours = Math.max(1, Math.min(72, Number(form.closesInHours) || 24));
    const now = new Date();
    const poolId = uid('pool');
    const pin = generatePin();
    dispatch({
      type: 'createPool',
      pool: {
        id: poolId,
        title: form.title.trim(),
        cluster: form.cluster,
        wholesaleTotal: wholesale,
        retailEquivalent: retail,
        totalSlots: slots,
        deliveryPerSlot: POOL_DELIVERY_PER_SLOT,
        closesAt: new Date(now.getTime() + hours * 3_600_000).toISOString(),
        supplier: form.supplier.trim() || 'Verified Ogige Wholesale Line',
        participants: [host]
      },
      order: {
        id: shortCode('BAG', data.orders.map((o) => o.id)),
        type: 'sharebag',
        title: `Host Slot (${form.cluster}): ${form.title.trim()}`,
        itemsSummary: `Slot 1/${slots} locked • Waiting for ${slots - 1} lodge neighbours`,
        totalLocked: perSlot,
        deliveryZone: `${form.cluster} cluster`,
        runnerName: 'Ogige Bulk Dispatch',
        pin,
        step: 0,
        status: 'active',
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        poolId,
        participant: host
      }
    });
    setForm(empty);
    setError(null);
    onClose();
    onCreated();
    notify(`New ${form.cluster} Share-Bag launched! Invite your neighbours.`);
  };

  return (
    <Modal open={open} onClose={onClose} title="Start a UNN Hostel Pool" subtitle="Split wholesale bags with students in your lodge axis">
      <form onSubmit={submit} className="space-y-3 p-6">
        <div>
          <Label htmlFor="sp-title">Bulk Item & Split Description *</Label>
          <Input id="sp-title" required placeholder="e.g., 50kg Honey Beans Bag (Split 5 Ways)" value={form.title} onChange={(e) => set({ title: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="sp-cluster">Hostel Cluster</Label>
            <Select id="sp-cluster" value={form.cluster} onChange={(e) => set({ cluster: e.target.value as Cluster })}>
              {CLUSTERS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="sp-slots">Number of Slots (2–10)</Label>
            <Input id="sp-slots" type="number" min={2} max={10} value={form.totalSlots} onChange={(e) => set({ totalSlots: e.target.value })} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="sp-wholesale">Ogige Wholesale Price (₦) *</Label>
            <Input id="sp-wholesale" type="number" inputMode="numeric" required placeholder="e.g., 65000" value={form.wholesaleTotal} onChange={(e) => set({ wholesaleTotal: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="sp-retail">Est. Retail Total (₦)</Label>
            <Input id="sp-retail" type="number" inputMode="numeric" placeholder="e.g., 78000" value={form.retailEquivalent} onChange={(e) => set({ retailEquivalent: e.target.value })} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="sp-supplier">Wholesaler (optional)</Label>
            <Select id="sp-supplier" value={form.supplier} onChange={(e) => set({ supplier: e.target.value })}>
              <option value="">Any verified wholesaler</option>
              {data.traders
                .filter((t) => t.verified)
                .map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="sp-hours">Closes In</Label>
            <Select id="sp-hours" value={form.closesInHours} onChange={(e) => set({ closesInHours: e.target.value })}>
              <option value="6">6 hours</option>
              <option value="12">12 hours</option>
              <option value="24">24 hours</option>
              <option value="48">2 days</option>
              <option value="72">3 days</option>
            </Select>
          </div>
        </div>
        <div>
          <Label htmlFor="sp-host">Your Name & Lodge (Pool Starter) *</Label>
          <Input id="sp-host" required placeholder="e.g., Obinna (Hilltop Marvel Lodge)" value={form.hostName} onChange={(e) => set({ hostName: e.target.value })} />
        </div>
        {perSlot > 0 && (
          <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
            Each student pays <strong>{formatNaira(perSlot)}</strong> ({formatNaira(perSlot - POOL_DELIVERY_PER_SLOT)} goods + {formatNaira(POOL_DELIVERY_PER_SLOT)} delivery).
          </p>
        )}
        {error && (
          <p role="alert" className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {error}
          </p>
        )}
        <button type="submit" className="w-full py-3.5 rounded-2xl bg-forest text-amber-200 font-extrabold text-sm shadow-md">
          Launch Pool & Lock Slot #1
        </button>
      </form>
    </Modal>
  );
}

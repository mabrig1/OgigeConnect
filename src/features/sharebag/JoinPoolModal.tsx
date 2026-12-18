import { useState, type FormEvent } from 'react';
import { Lock } from 'lucide-react';
import { Modal } from '../../components/Modal';
import { Input, Label } from '../../components/Field';
import { formatNaira } from '../../lib/format';
import { generatePin, shortCode } from '../../lib/ids';
import { poolMath } from '../../lib/pools';
import { useStore, useToast } from '../../state/store';
import type { Pool } from '../../types';

interface Props {
  pool: Pool | null;
  onClose: () => void;
  onJoined: () => void;
}

export function JoinPoolModal({ pool, onClose, onJoined }: Props) {
  const { data, dispatch } = useStore();
  const { notify } = useToast();
  const [name, setName] = useState('');
  const [lodge, setLodge] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!pool) return null;
  // always read the live pool so a slot taken in another tab is respected
  const live = data.pools.find((p) => p.id === pool.id) ?? pool;
  const m = poolMath(live);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !lodge.trim()) {
      setError('Please enter your first name and hostel/lodge.');
      return;
    }
    if (!m.canJoin) {
      setError('Sorry — this pool just filled up or closed.');
      return;
    }
    const tag = `${name.trim()} (${lodge.trim()})`;
    if (live.participants.some((p) => p.toLowerCase() === tag.toLowerCase())) {
      setError('You already hold a slot in this pool.');
      return;
    }
    const pin = generatePin();
    const now = new Date().toISOString();
    dispatch({
      type: 'joinPool',
      poolId: live.id,
      participant: tag,
      order: {
        id: shortCode('BAG', data.orders.map((o) => o.id)),
        type: 'sharebag',
        title: `UNN Share-Bag (${live.cluster}): ${live.title}`,
        itemsSummary: `1/${live.totalSlots} wholesale slot • Joined as ${tag}`,
        totalLocked: m.perSlotTotal,
        deliveryZone: `${live.cluster} drop-off point`,
        runnerName: 'Share-Bag Campus Shuttle',
        pin,
        step: 0,
        status: 'active',
        createdAt: now,
        updatedAt: now,
        poolId: live.id,
        participant: tag
      }
    });
    setName('');
    setLodge('');
    setError(null);
    onClose();
    onJoined();
    notify(
      m.slotsLeft === 1 ? `You completed the ${live.cluster} Share-Bag! PIN: ${pin}` : `Slot secured in ${live.cluster} Share-Bag! PIN: ${pin}`
    );
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={live.title}
      subtitle={`Your funds stay in escrow until the bag is divided fairly at the ${live.cluster} drop point. Full refund if the pool doesn't fill before it closes.`}
    >
      <form onSubmit={submit} className="space-y-3 p-6">
        <span className="inline-block text-xs font-extrabold px-3 py-1 rounded-full bg-amber-100 text-clay-dark">
          {live.cluster} Hostel Share-Bag • {m.slotsLeft} left
        </span>
        <div>
          <Label htmlFor="jp-name">Your First Name *</Label>
          <Input id="jp-name" required placeholder="e.g., Kosisochukwu" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="jp-lodge">Hostel Hall or Off-Campus Lodge *</Label>
          <Input id="jp-lodge" required placeholder="e.g., Okpara Hall Room 204 / De Royals Lodge" value={lodge} onChange={(e) => setLodge(e.target.value)} />
        </div>
        <div className="rounded-2xl bg-cream border border-amber-200 p-3.5 flex justify-between items-center">
          <span className="text-xs font-bold text-stone-700">1 slot + split {formatNaira(live.deliveryPerSlot)} delivery:</span>
          <span className="text-lg font-extrabold text-forest">{formatNaira(m.perSlotTotal)}</span>
        </div>
        {error && (
          <p role="alert" className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={!m.canJoin}
          className="w-full py-3.5 rounded-2xl bg-clay hover:bg-[#B24B1D] disabled:opacity-50 text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2"
        >
          <Lock className="w-4 h-4" /> Lock Slot in Escrow
        </button>
      </form>
    </Modal>
  );
}

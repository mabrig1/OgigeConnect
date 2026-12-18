import { useEffect, useState, type FormEvent } from 'react';
import { Modal } from '../../components/Modal';
import { Input, Label, Select } from '../../components/Field';
import { formatNaira } from '../../lib/format';
import { uid } from '../../lib/ids';
import { isOutlier, priceStats } from '../../lib/pricing';
import { useStore, useToast } from '../../state/store';

const NEW = 'NEW_CUSTOM';

interface Props {
  open: boolean;
  /** null = let the user pick; otherwise pre-select this item */
  initialPriceId: string | null;
  onClose: () => void;
}

export function ReportPriceModal({ open, initialPriceId, onClose }: Props) {
  const { data, dispatch } = useStore();
  const { notify } = useToast();
  const [priceId, setPriceId] = useState('');
  const [customItem, setCustomItem] = useState('');
  const [customUnit, setCustomUnit] = useState('');
  const [observed, setObserved] = useState('');
  const [zone, setZone] = useState('');
  const [confirmOutlier, setConfirmOutlier] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const id = initialPriceId ?? data.prices[0]?.id ?? NEW;
    setPriceId(id);
    const item = data.prices.find((p) => p.id === id);
    setZone(item ? priceStats(item).lastZone : 'Opposite Terminal Gate B');
    setObserved('');
    setCustomItem('');
    setCustomUnit('');
    setConfirmOutlier(false);
    setError(null);
  }, [open, initialPriceId]);

  const selected = data.prices.find((p) => p.id === priceId);
  const stats = selected ? priceStats(selected) : null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const price = Math.round(Number(observed));
    if (!price || price < 50) {
      setError('Please enter a realistic Naira price observed in the market.');
      return;
    }
    const observation = { price, at: new Date().toISOString(), zone: zone.trim() || 'Relocated Ogige Zone' };

    if (priceId === NEW) {
      if (!customItem.trim()) {
        setError('Enter the name of the staple item you priced.');
        return;
      }
      if (data.prices.some((p) => p.item.toLowerCase() === customItem.trim().toLowerCase())) {
        setError('That item is already tracked — pick it from the list instead.');
        return;
      }
      dispatch({
        type: 'addPriceItem',
        item: { id: uid('pr'), item: customItem.trim(), unit: customUnit.trim() || 'Standard Market Unit', observations: [observation] }
      });
      notify(`Added "${customItem.trim()}" to the Nsukka Basket index!`);
    } else if (selected) {
      if (!confirmOutlier && isOutlier(selected, price)) {
        setConfirmOutlier(true);
        setError(`${formatNaira(price)} is far from the typical ${formatNaira(stats?.median)}. Double-check for a typo, then submit again to confirm.`);
        return;
      }
      dispatch({ type: 'reportPrice', priceId: selected.id, observation });
      notify('Thanks! Crowdsourced market price updated live.');
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Report Today's Ogige Price" subtitle="Help fellow Nsukka shoppers bargain with real numbers">
      <form onSubmit={submit} className="space-y-3.5 p-6">
        <div>
          <Label htmlFor="rp-item">Select Staple Item</Label>
          <Select
            id="rp-item"
            value={priceId}
            onChange={(e) => {
              setPriceId(e.target.value);
              setConfirmOutlier(false);
              setError(null);
            }}
          >
            {data.prices.map((p) => (
              <option key={p.id} value={p.id}>
                {p.item} ({p.unit})
              </option>
            ))}
            <option value={NEW}>+ Add another market item…</option>
          </Select>
          {stats && (
            <p className="text-[11px] text-stone-500 mt-1">
              Current fair range {formatNaira(stats.low)} – {formatNaira(stats.high)} from {stats.reports} reports
            </p>
          )}
        </div>

        {priceId === NEW && (
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <Label htmlFor="rp-new">New Item Name *</Label>
              <Input id="rp-new" placeholder="e.g., Medium Yam Tubers" value={customItem} onChange={(e) => setCustomItem(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="rp-unit">Measure / Unit</Label>
              <Input id="rp-unit" placeholder="e.g., Heap of 5" value={customUnit} onChange={(e) => setCustomUnit(e.target.value)} />
            </div>
          </div>
        )}

        <div>
          <Label htmlFor="rp-price">Actual Price Paid / Quoted Today (₦) *</Label>
          <Input
            id="rp-price"
            type="number"
            inputMode="numeric"
            required
            placeholder={stats ? String(stats.median) : 'e.g., 3300'}
            value={observed}
            onChange={(e) => {
              setObserved(e.target.value);
              setConfirmOutlier(false);
            }}
            className="bg-cream border-amber-300 font-extrabold text-base text-forest"
          />
        </div>

        <div>
          <Label htmlFor="rp-zone">Which Relocated Zone / Plaza?</Label>
          <Input id="rp-zone" placeholder="e.g., Peace Plaza Opposite Terminal Gate B" value={zone} onChange={(e) => setZone(e.target.value)} />
        </div>

        {error && (
          <p role="alert" className={`text-xs font-semibold rounded-xl px-3 py-2 border ${confirmOutlier ? 'text-amber-900 bg-amber-50 border-amber-300' : 'text-red-700 bg-red-50 border-red-200'}`}>
            {error}
          </p>
        )}

        <button type="submit" className="w-full py-3.5 rounded-2xl bg-clay-light hover:bg-[#C25A1B] text-white font-extrabold text-sm shadow-md">
          {confirmOutlier ? 'Yes, Submit This Price' : 'Submit Price Observation'}
        </button>
      </form>
    </Modal>
  );
}

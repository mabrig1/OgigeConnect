import { useState, type FormEvent } from 'react';
import { Modal } from '../../components/Modal';
import { Input, Label, Select } from '../../components/Field';
import { CATEGORIES } from '../../data/seed';
import { uid } from '../../lib/ids';
import { normaliseNgPhone, toWhatsApp } from '../../lib/phone';
import { useStore, useToast } from '../../state/store';
import type { TraderCategory } from '../../types';

const empty = { name: '', category: 'Foodstuff' as TraderCategory, oldLocation: '', newLocation: '', specialties: '', phone: '', openHours: '' };

export function RegisterShopModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, dispatch } = useStore();
  const { notify } = useToast();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState<string | null>(null);
  const set = (patch: Partial<typeof empty>) => setForm((f) => ({ ...f, ...patch }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name || !form.oldLocation.trim() || !form.newLocation.trim()) {
      setError('Please fill in business name, former Ogige stall, and new directions.');
      return;
    }
    const phone = normaliseNgPhone(form.phone);
    if (!phone) {
      setError('Enter a valid Nigerian phone number, e.g. 0803 412 8901.');
      return;
    }
    const dupe = data.traders.find((t) => t.phone === phone || t.name.toLowerCase() === name.toLowerCase());
    if (dupe) {
      setError(`"${dupe.name}" is already in the directory with this name or phone.`);
      return;
    }
    dispatch({
      type: 'addTrader',
      trader: {
        id: uid('tr'),
        name,
        // community submissions stay unverified until checked on the ground
        verified: false,
        userAdded: true,
        category: form.category,
        oldLocation: form.oldLocation.trim(),
        newLocation: form.newLocation.trim(),
        specialties: form.specialties.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 8),
        phone,
        whatsapp: toWhatsApp(phone),
        openHours: form.openHours.trim() || '7:30 AM – 6:00 PM',
        rating: 5.0
      }
    });
    setForm(empty);
    setError(null);
    onClose();
    notify(`"${name}" mapped to the relocated directory!`);
  };

  return (
    <Modal open={open} onClose={onClose} title="Map a Relocated Ogige Shop" subtitle="Help old customers & UNN students find a displaced stall for free" className="sm:max-w-lg">
      <form onSubmit={submit} className="space-y-3.5 p-6">
        <div>
          <Label htmlFor="rs-name">Trader / Business Name *</Label>
          <Input id="rs-name" required placeholder="e.g., Papa Nkechi Wholesale Yam & Garri" value={form.name} onChange={(e) => set({ name: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="rs-cat">Market Category</Label>
            <Select id="rs-cat" value={form.category} onChange={(e) => set({ category: e.target.value as TraderCategory })}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="rs-phone">WhatsApp / Phone *</Label>
            <Input id="rs-phone" type="tel" inputMode="tel" required placeholder="0803..." value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
          </div>
        </div>
        <div>
          <Label htmlFor="rs-old">Former Ogige Market Location (WAS) *</Label>
          <Input id="rs-old" required placeholder="e.g., Former Ogige Main Electronics Line, Stall 19" value={form.oldLocation} onChange={(e) => set({ oldLocation: e.target.value })} />
        </div>
        <div>
          <Label htmlFor="rs-new" className="text-forest">
            New Relocated Landmark Directions (NOW) *
          </Label>
          <Input
            id="rs-new"
            required
            placeholder="e.g., Opposite New Bus Terminal Gate B, Victory Plaza, Shop 6"
            value={form.newLocation}
            onChange={(e) => set({ newLocation: e.target.value })}
            className="bg-emerald-50/60 border-emerald-300"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="rs-items">Top Items Sold (comma separated)</Label>
            <Input id="rs-items" placeholder="e.g., Sweet Yams, Adani Rice" value={form.specialties} onChange={(e) => set({ specialties: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="rs-hours">Opening Hours</Label>
            <Input id="rs-hours" placeholder="7:30 AM – 6:00 PM" value={form.openHours} onChange={(e) => set({ openHours: e.target.value })} />
          </div>
        </div>
        {error && (
          <p role="alert" className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {error}
          </p>
        )}
        <p className="text-[11px] text-stone-500">New listings show as “Pending Check” until a field agent confirms the stall.</p>
        <div className="flex gap-2.5 pt-1">
          <button type="button" onClick={onClose} className="flex-1 py-3 rounded-2xl bg-stone-100 text-stone-700 font-bold text-sm">
            Cancel
          </button>
          <button type="submit" className="flex-1 py-3 rounded-2xl bg-forest text-amber-200 font-extrabold shadow-md text-sm">
            Pin Relocated Stall
          </button>
        </div>
      </form>
    </Modal>
  );
}

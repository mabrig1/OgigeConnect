import { useMemo, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import { Lock, Mic, Plus, ShieldCheck, ShoppingBag, Square, Store, Trash2, Wand2 } from 'lucide-react';
import { DELIVERY_ZONES, RUNNERS } from '../../data/seed';
import { formatDuration, formatNaira } from '../../lib/format';
import { generatePin, shortCode, uid } from '../../lib/ids';
import { findPriceMatch, priceStats } from '../../lib/pricing';
import { MAX_VOICE_SECONDS, useVoiceRecorder } from '../../hooks/useVoiceRecorder';
import { VoiceNotePlayer } from '../../components/VoiceNotePlayer';
import { useStore, useToast } from '../../state/store';
import { autoBudget, DEFAULT_NOTES, type RunnerDraft } from './draft';

interface Props {
  draft: RunnerDraft;
  setDraft: Dispatch<SetStateAction<RunnerDraft>>;
  onOrderPlaced: () => void;
}

const inputCls =
  'px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-clay';

export function RunnerTab({ draft, setDraft, onOrderPlaced }: Props) {
  const { data, dispatch } = useStore();
  const { notify } = useToast();
  const voice = useVoiceRecorder((msg) => notify(msg, 'info'));
  const [name, setName] = useState('');
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');

  const update = (patch: Partial<RunnerDraft>) => setDraft((d) => ({ ...d, ...patch }));

  const itemsTotal = useMemo(() => draft.items.reduce((s, i) => s + (Number(i.targetPrice) || 0), 0), [draft.items]);
  const goodsCap = draft.budgetCap ?? autoBudget(itemsTotal);
  const zone = DELIVERY_ZONES.find((z) => z.id === draft.zoneId) ?? DELIVERY_ZONES[0];
  const runner = RUNNERS.find((r) => r.id === draft.runnerId) ?? RUNNERS[0];
  const fees = zone.runnerFee + zone.transportFee;
  const total = goodsCap + fees;
  const capTooLow = goodsCap < itemsTotal;

  const match = name.trim().length > 2 ? findPriceMatch(data.prices, name) : undefined;
  const matchStats = match ? priceStats(match) : undefined;

  const addItem = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      notify('Enter an item name to add to your market list.', 'error');
      return;
    }
    const target = Number(price) || matchStats?.median || 0;
    if (target <= 0) {
      notify('Add an estimated price so the runner knows your limit.', 'error');
      return;
    }
    update({
      items: [...draft.items, { id: uid('it'), name: name.trim(), qty: qty.trim() || match?.unit || '1 Standard Measure', targetPrice: Math.round(target) }]
    });
    setName('');
    setQty('');
    setPrice('');
  };

  const setItemPrice = (id: string, value: number) =>
    update({ items: draft.items.map((i) => (i.id === id ? { ...i, targetPrice: Math.max(0, value) } : i)) });

  const dispatchRunner = (e: FormEvent) => {
    e.preventDefault();
    if (voice.recording) {
      notify('Stop the voice recording first.', 'error');
      return;
    }
    if (draft.items.length === 0 && !voice.note) {
      notify('Add at least one item or record a voice note shopping list.', 'error');
      return;
    }
    if (capTooLow) {
      notify('Your budget cap cannot be lower than your estimated items total.', 'error');
      return;
    }
    const pin = generatePin();
    const now = new Date().toISOString();
    dispatch({
      type: 'placeOrder',
      order: {
        id: shortCode('ORD', data.orders.map((o) => o.id)),
        type: 'runner',
        title: draft.vendor ? `Runner → ${draft.vendor.name}` : 'Ogige Market Runner Errand',
        itemsSummary: draft.items.length ? draft.items.map((i) => `${i.qty} ${i.name}`).join(', ') : 'Voice-note market list',
        notes: draft.notes,
        totalLocked: total,
        goodsCap,
        feesTotal: fees,
        deliveryZone: zone.name,
        runnerName: `${runner.name} (${runner.badgeId})`,
        pin,
        step: 0,
        status: 'active',
        createdAt: now,
        updatedAt: now,
        voiceNote: voice.note
      }
    });
    voice.setNote(null);
    update({ vendor: null, items: [], notes: DEFAULT_NOTES, budgetCap: null });
    onOrderPlaced();
    notify(`Escrow locked! Your delivery release PIN is ${pin}`);
  };

  return (
    <section className="space-y-5">
      <div className="bg-gradient-to-r from-[#8E3B16] via-[#B44D1E] to-clay rounded-3xl p-5 sm:p-6 text-white shadow-md">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/20 text-amber-100 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" /> Escrow-Protected Market Errands
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold">Send a Vetted Ogige Market Runner</h2>
          <p className="text-xs sm:text-sm text-amber-50/90 max-w-2xl">
            Skip scorching sun and shuttle queues. List your items or attach a voice note—our uniformed runner buys at real wholesale
            prices, uploads scale/receipt photos, and delivers to your gate. Unspent budget is refunded.
          </p>
        </div>
      </div>

      {draft.vendor && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-forest text-amber-300 flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div className="text-xs">
              <div className="font-bold text-forest">Routing runner to: {draft.vendor.name}</div>
              <div className="text-emerald-800">{draft.vendor.newLocation}</div>
            </div>
          </div>
          <button onClick={() => update({ vendor: null })} className="text-xs text-emerald-800 hover:text-red-700 font-semibold px-2 py-1">
            Clear
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-stone-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-stone-900 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-clay" /> 1. Build Your Market List
              </h3>
              <span className="text-xs font-bold text-stone-500">Est. goods: {formatNaira(itemsTotal)}</span>
            </div>

            <form onSubmit={addItem} className="space-y-1.5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  list="price-items"
                  aria-label="Item name"
                  placeholder="Item (e.g. Honey Beans, Gas Refill)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`sm:col-span-5 ${inputCls}`}
                />
                <datalist id="price-items">
                  {data.prices.map((p) => (
                    <option key={p.id} value={p.item} />
                  ))}
                </datalist>
                <input aria-label="Quantity" placeholder="Qty (e.g. 1 Painter / 6kg)" value={qty} onChange={(e) => setQty(e.target.value)} className={`sm:col-span-4 ${inputCls}`} />
                <div className="sm:col-span-3 flex gap-1.5">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    aria-label="Estimated price in Naira"
                    placeholder={matchStats ? String(matchStats.median) : '₦ Est.'}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className={`w-full ${inputCls}`}
                  />
                  <button type="submit" className="px-3 py-2.5 rounded-xl bg-forest hover:bg-emerald-900 text-white font-bold text-xs shrink-0" aria-label="Add item">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {match && matchStats && (
                <p className="text-[11px] text-emerald-800 flex items-center gap-1">
                  <Wand2 className="w-3.5 h-3.5" /> Nsukka Basket fair range for <strong>{match.item}</strong>: {formatNaira(matchStats.low)} – {formatNaira(matchStats.high)}
                  {!price && ' (median used if you leave price empty)'}
                </p>
              )}
            </form>

            <ul className="space-y-2">
              {draft.items.length === 0 ? (
                <li className="text-center py-5 text-xs text-stone-400 border border-dashed border-stone-200 rounded-2xl">
                  No text items yet—add items above or record a voice note below.
                </li>
              ) : (
                draft.items.map((item, idx) => (
                  <li key={item.id} className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-cream border border-stone-200/80 text-sm">
                    <div className="min-w-0">
                      <span className="font-bold text-stone-800">
                        {idx + 1}. {item.name}
                      </span>
                      <span className="text-stone-500 ml-2 text-xs">({item.qty})</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-stone-400">₦</span>
                      <input
                        type="number"
                        min={0}
                        step={50}
                        aria-label={`Price for ${item.name}`}
                        value={item.targetPrice}
                        onChange={(e) => setItemPrice(item.id, Number(e.target.value))}
                        className="w-20 text-right font-extrabold text-forest bg-transparent border-b border-dashed border-stone-300 focus:outline-none focus:border-clay"
                      />
                      <button
                        type="button"
                        onClick={() => update({ items: draft.items.filter((i) => i.id !== item.id) })}
                        className="text-stone-400 hover:text-red-600"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))
              )}
            </ul>

            <div className="space-y-3 pt-2 border-t border-stone-100">
              <label htmlFor="notes" className="block text-xs font-bold text-stone-700">
                Bargaining & Quality Instructions (Igbo / Pidgin / English)
              </label>
              <textarea
                id="notes"
                rows={2}
                value={draft.notes}
                onChange={(e) => update({ notes: e.target.value })}
                placeholder="e.g., Make sure the garri is dry yellow Adani garri. Don't buy soft tomatoes..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-clay"
              />

              <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-50/80 border border-amber-200 rounded-2xl p-3">
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${voice.recording ? 'bg-red-600 text-white animate-pulse' : 'bg-amber-200/80 text-clay-dark'}`}>
                    <Mic className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <div className="font-bold text-stone-800" aria-live="polite">
                      {voice.recording
                        ? `Recording… ${formatDuration(voice.seconds)} / ${formatDuration(MAX_VOICE_SECONDS)}`
                        : voice.note
                          ? 'Voice instructions attached'
                          : 'Prefer explaining by voice note?'}
                    </div>
                    <div className="text-stone-500">
                      {voice.note ? <VoiceNotePlayer note={voice.note} compact /> : 'Record clear Igbo/English instructions for your runner'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {voice.note && !voice.recording && (
                    <button type="button" onClick={() => voice.setNote(null)} className="text-xs text-red-700 hover:underline font-semibold px-2">
                      Remove
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void voice.toggle()}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                      voice.recording ? 'bg-red-600 text-white' : 'bg-forest text-amber-100 hover:bg-emerald-900'
                    }`}
                  >
                    {voice.recording ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" /> Stop & Attach
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5" /> {voice.note ? 'Re-record' : 'Record Voice Clip'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 shadow-sm border border-stone-200 space-y-3.5">
            <h3 className="text-base font-extrabold text-stone-900">2. Choose Vetted In-Market Runner</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Runner">
              {RUNNERS.map((r) => {
                const active = draft.runnerId === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => update({ runnerId: r.id })}
                    className={`text-left p-3.5 rounded-2xl border transition flex flex-col justify-between gap-2 ${
                      active ? 'bg-emerald-50/90 border-forest ring-2 ring-forest' : 'bg-stone-50 border-stone-200 hover:border-amber-400'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-2xl bg-forest text-amber-300 font-extrabold text-sm flex items-center justify-center shrink-0">{r.initials}</div>
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-stone-900 truncate">{r.name}</div>
                        <div className="text-[11px] text-emerald-800 font-semibold">
                          ★ {r.rating} ({r.trips} runs)
                        </div>
                      </div>
                    </div>
                    <div className="text-[11px] text-stone-600 leading-snug">{r.specialty}</div>
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700">
                      <span className="relative flex w-2 h-2">
                        <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                        <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-500" />
                      </span>
                      {r.status}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <form onSubmit={dispatchRunner} className="bg-white rounded-3xl p-5 shadow-md border border-stone-200 space-y-4 lg:sticky lg:top-32">
            <h3 className="text-base font-extrabold text-stone-900 flex items-center gap-2">
              <Lock className="w-5 h-5 text-forest" /> 3. Budget Cap & Delivery
            </h3>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="cap" className="block text-xs font-bold text-stone-700">
                  Maximum Goods Budget Cap (₦)
                </label>
                {draft.budgetCap !== null && (
                  <button type="button" onClick={() => update({ budgetCap: null })} className="text-[11px] font-bold text-clay hover:underline">
                    Use auto (+10%)
                  </button>
                )}
              </div>
              <input
                id="cap"
                type="number"
                inputMode="numeric"
                min={itemsTotal}
                step={100}
                value={goodsCap}
                onChange={(e) => update({ budgetCap: e.target.value === '' ? null : Math.max(0, Number(e.target.value)) })}
                aria-invalid={capTooLow}
                className={`w-full px-4 py-3 rounded-2xl bg-cream border font-extrabold text-base text-forest focus:outline-none focus:ring-2 focus:ring-clay ${
                  capTooLow ? 'border-red-400' : 'border-amber-300'
                }`}
              />
              <p className={`text-[11px] ${capTooLow ? 'text-red-700 font-semibold' : 'text-stone-500'}`}>
                {capTooLow
                  ? `Cap must be at least your items total (${formatNaira(itemsTotal)}).`
                  : draft.budgetCap === null
                    ? 'Auto: items total + 10% bargaining buffer. Unspent balance is refunded when you confirm your PIN.'
                    : 'Unspent balance is refunded automatically when you confirm your PIN.'}
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="zone" className="block text-xs font-bold text-stone-700">
                Delivery Area (UNN Hostels & Nsukka Town)
              </label>
              <select
                id="zone"
                value={draft.zoneId}
                onChange={(e) => update({ zoneId: e.target.value })}
                className="w-full px-3.5 py-3 rounded-2xl bg-stone-50 border border-stone-200 text-sm font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-clay"
              >
                {DELIVERY_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>

            <dl className="rounded-2xl bg-cream border border-stone-200/90 p-4 space-y-2 text-xs">
              <div className="flex justify-between text-stone-600">
                <dt>Goods budget cap (escrow):</dt>
                <dd className="font-bold text-stone-900">{formatNaira(goodsCap)}</dd>
              </div>
              <div className="flex justify-between text-stone-600">
                <dt>Vetted market runner fee:</dt>
                <dd className="font-bold text-stone-900">{formatNaira(zone.runnerFee)}</dd>
              </div>
              <div className="flex justify-between text-stone-600">
                <dt>Okada / campus shuttle delivery:</dt>
                <dd className="font-bold text-stone-900">{formatNaira(zone.transportFee)}</dd>
              </div>
              <div className="border-t border-stone-300 pt-2.5 flex justify-between items-center text-sm">
                <dt className="font-extrabold text-stone-900">Total escrow lock:</dt>
                <dd className="text-lg font-extrabold text-forest">{formatNaira(total)}</dd>
              </div>
            </dl>

            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 flex items-start gap-2.5 text-[11px] text-emerald-950">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                <strong>4-Digit Delivery Release PIN:</strong> generated on checkout. Do not share your PIN until you inspect your items & receipt at
                your gate.
              </span>
            </div>

            <button
              type="submit"
              disabled={capTooLow || voice.recording}
              className="w-full py-3.5 px-4 rounded-2xl bg-clay hover:bg-[#B24B1D] disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-lg transition flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" /> Fund Escrow & Dispatch {runner.name.split(' ')[0]}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

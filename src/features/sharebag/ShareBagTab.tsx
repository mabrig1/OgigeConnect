import { useMemo, useState } from 'react';
import { CircleCheck, Clock, Lock, MapPin, Plus, Share2, Users } from 'lucide-react';
import { CLUSTERS } from '../../data/seed';
import { formatNaira } from '../../lib/format';
import { poolMath } from '../../lib/pools';
import { waLink } from '../../lib/phone';
import { useNow } from '../../hooks/useNow';
import { useStore, useToast } from '../../state/store';
import type { Pool } from '../../types';
import { JoinPoolModal } from './JoinPoolModal';
import { StartPoolModal } from './StartPoolModal';

type Filter = 'All' | (typeof CLUSTERS)[number];
type Show = 'open' | 'all';

export function ShareBagTab({ onOrderPlaced }: { onOrderPlaced: () => void }) {
  const { data } = useStore();
  const { notify } = useToast();
  const now = useNow();
  const [cluster, setCluster] = useState<Filter>('All');
  const [show, setShow] = useState<Show>('open');
  const [joinPool, setJoinPool] = useState<Pool | null>(null);
  const [startOpen, setStartOpen] = useState(false);

  const pools = useMemo(() => {
    return data.pools
      .filter((p) => cluster === 'All' || p.cluster === cluster)
      .map((p) => ({ pool: p, m: poolMath(p, now) }))
      .filter(({ m }) => show === 'all' || m.canJoin)
      .sort((a, b) => Number(b.m.canJoin) - Number(a.m.canJoin) || new Date(a.pool.closesAt).getTime() - new Date(b.pool.closesAt).getTime());
  }, [data.pools, cluster, show, now]);

  const sharePool = async (pool: Pool) => {
    const m = poolMath(pool, now);
    const text = `Join my UNN Share-Bag on OgigeConnect: ${pool.title} — only ${formatNaira(m.perSlotTotal)} per slot (save ${formatNaira(
      m.savingsPerStudent
    )}). ${m.slotsLeft} slot${m.slotsLeft === 1 ? '' : 's'} left in ${pool.cluster}. ${location.origin}${location.pathname}#sharebag`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'UNN Share-Bag', text });
        return;
      } catch {
        /* user cancelled — fall back to WhatsApp */
      }
    }
    window.open(waLink(null, text), '_blank', 'noopener');
    notify('Opening WhatsApp to invite lodge neighbours');
  };

  return (
    <section className="space-y-5">
      <div className="bg-gradient-to-r from-forest via-[#1D523A] to-clay rounded-3xl p-5 sm:p-6 text-white shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-amber-200 text-xs font-semibold">
              <Users className="w-3.5 h-3.5" /> UNN Hostel & Lodge Wholesale Pools
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold">UNN Share-Bag: Split 50kg Bags & Cartons</h2>
            <p className="text-xs sm:text-sm text-emerald-50/90">
              Team up with 4–6 students in your hostel or lodge cluster to buy directly from Ogige wholesalers. Save 15%–25% off retail and pay
              just <strong>₦400</strong> split delivery!
            </p>
          </div>
          <button
            onClick={() => setStartOpen(true)}
            className="inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-stone-950 font-extrabold text-sm px-4 py-3 rounded-2xl shadow-lg transition shrink-0"
          >
            <Plus className="w-4 h-4" /> Start Hostel Pool
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {(['All', ...CLUSTERS] as Filter[]).map((c) => (
          <button
            key={c}
            onClick={() => setCluster(c)}
            aria-pressed={cluster === c}
            className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition ${
              cluster === c ? 'bg-forest text-amber-200 shadow-sm' : 'bg-white text-stone-600 border border-stone-200 hover:border-amber-400'
            }`}
          >
            {c === 'All' ? 'All UNN Clusters' : `${c} Cluster`}
          </button>
        ))}
        <div className="ml-auto flex rounded-2xl bg-white border border-stone-200 p-0.5 shrink-0">
          {(['open', 'all'] as Show[]).map((s) => (
            <button
              key={s}
              onClick={() => setShow(s)}
              aria-pressed={show === s}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold ${show === s ? 'bg-amber-100 text-clay-dark' : 'text-stone-500'}`}
            >
              {s === 'open' ? 'Open' : 'All'}
            </button>
          ))}
        </div>
      </div>

      {pools.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-stone-200 space-y-3">
          <Users className="w-10 h-10 text-stone-400 mx-auto" />
          <h3 className="text-base font-bold text-stone-800">No open pools in this cluster right now</h3>
          <p className="text-xs text-stone-500">Start one and invite your lodge neighbours on WhatsApp.</p>
          <button onClick={() => setStartOpen(true)} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest text-amber-100 text-xs font-bold">
            <Plus className="w-4 h-4" /> Start Hostel Pool
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pools.map(({ pool, m }) => (
            <article key={pool.id} className={`bg-white rounded-3xl p-5 shadow-sm border border-stone-200 flex flex-col justify-between gap-4 ${!m.canJoin ? 'opacity-80' : ''}`}>
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold px-3 py-1 rounded-full bg-amber-100 text-clay-dark">
                    <MapPin className="w-3.5 h-3.5" /> {pool.cluster} Cluster
                  </span>
                  {m.savingsPerStudent > 0 && (
                    <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                      Save {formatNaira(m.savingsPerStudent)} ({m.savingsPct}%) / student
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-stone-900 leading-snug">{pool.title}</h3>
                  <p className="text-xs text-stone-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>
                      Source: <strong className="text-stone-700">{pool.supplier}</strong>
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-bold ${
                        m.deadline.closed ? 'text-stone-500' : m.deadline.urgent ? 'text-red-700' : 'text-stone-600'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" /> {m.deadline.label}
                    </span>
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-forest">
                      {m.filled} of {pool.totalSlots} students joined
                    </span>
                    <span className={m.isFull ? 'text-emerald-700' : m.deadline.closed ? 'text-stone-500' : 'text-clay'}>
                      {m.isFull ? 'Pool complete! Dispatching' : m.deadline.closed ? 'Expired — escrow refunded' : `${m.slotsLeft} slot${m.slotsLeft > 1 ? 's' : ''} left`}
                    </span>
                  </div>
                  <div
                    className="w-full h-3 rounded-full bg-stone-100 overflow-hidden p-0.5 border border-stone-200"
                    role="progressbar"
                    aria-valuenow={m.filled}
                    aria-valuemin={0}
                    aria-valuemax={pool.totalSlots}
                    aria-label="Slots filled"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${m.isFull ? 'bg-emerald-600' : 'bg-gradient-to-r from-clay to-amber-500'}`}
                      style={{ width: `${m.progressPct}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {pool.participants.map((p, i) => (
                      <span key={`${p}-${i}`} className="text-[11px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded-lg">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-cream border border-amber-200/80 p-3.5 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="text-stone-500">Full wholesale bag</div>
                    <div className="font-bold text-stone-800 text-sm">{formatNaira(pool.wholesaleTotal)}</div>
                    <div className="text-[11px] text-stone-400 line-through">Retail: {formatNaira(pool.retailEquivalent)}</div>
                  </div>
                  <div className="border-l border-amber-200 pl-3">
                    <div className="text-stone-500">Your 1/{pool.totalSlots} share + delivery</div>
                    <div className="font-extrabold text-forest text-base">{formatNaira(m.perSlotTotal)}</div>
                    <div className="text-[11px] text-emerald-800 font-semibold">Includes {formatNaira(pool.deliveryPerSlot)} hostel drop</div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  disabled={!m.canJoin}
                  onClick={() => setJoinPool(pool)}
                  className={`flex-1 py-3 px-4 rounded-2xl font-extrabold text-xs sm:text-sm transition flex items-center justify-center gap-2 ${
                    m.canJoin ? 'bg-forest hover:bg-emerald-900 text-amber-100 shadow-sm' : 'bg-emerald-100 text-emerald-800 cursor-not-allowed'
                  }`}
                >
                  {m.isFull ? (
                    <>
                      <CircleCheck className="w-4 h-4" /> Pool Filled & Dispatched
                    </>
                  ) : m.deadline.closed ? (
                    'Pool Closed'
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-amber-400" /> Join Slot ({formatNaira(m.perSlotTotal)})
                    </>
                  )}
                </button>
                {m.canJoin && (
                  <button
                    onClick={() => void sharePool(pool)}
                    className="px-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-forest hover:bg-emerald-100"
                    aria-label={`Invite friends to ${pool.title}`}
                    title="Invite lodge neighbours"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <JoinPoolModal pool={joinPool} onClose={() => setJoinPool(null)} onJoined={onOrderPlaced} />
      <StartPoolModal open={startOpen} onClose={() => setStartOpen(false)} onCreated={onOrderPlaced} />
    </section>
  );
}

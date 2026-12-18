import { useMemo, useState } from 'react';
import { MapPin, Scale, Search, ShoppingBag, TrendingUp, X } from 'lucide-react';
import { Sparkline } from '../../components/Sparkline';
import { formatNaira, timeAgo } from '../../lib/format';
import { priceStats } from '../../lib/pricing';
import { useNow } from '../../hooks/useNow';
import { useStore } from '../../state/store';
import type { PriceItem, Trend } from '../../types';
import { ReportPriceModal } from './ReportPriceModal';

type TrendFilter = 'All' | Trend;

const TREND_STYLE: Record<Trend, { badge: string; label: string; color: string }> = {
  Dropped: { badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', label: '↓ Dropped', color: '#047857' },
  Rising: { badge: 'bg-red-100 text-red-800 border-red-200', label: '↑ Rising', color: '#b91c1c' },
  Stable: { badge: 'bg-amber-100 text-amber-900 border-amber-200', label: '• Stable', color: '#b45309' }
};

interface Props {
  onAddToRunner: (item: PriceItem, median: number) => void;
}

export function PricesTab({ onAddToRunner }: Props) {
  const { data } = useStore();
  const now = useNow(60_000);
  const [query, setQuery] = useState('');
  const [trend, setTrend] = useState<TrendFilter>('All');
  const [reportFor, setReportFor] = useState<string | null | undefined>(undefined);

  const rows = useMemo(() => {
    const q = query.toLowerCase().trim();
    return data.prices
      .map((p) => ({ p, s: priceStats(p) }))
      .filter(({ p }) => !q || `${p.item} ${p.unit}`.toLowerCase().includes(q))
      .filter(({ s }) => trend === 'All' || s.trend === trend)
      .sort((a, b) => new Date(b.s.lastAt ?? 0).getTime() - new Date(a.s.lastAt ?? 0).getTime());
  }, [data.prices, query, trend]);

  const totalReports = data.prices.reduce((n, p) => n + p.observations.length, 0);

  return (
    <section className="space-y-5">
      <div className="bg-gradient-to-r from-forest to-[#285E45] rounded-3xl p-5 sm:p-6 text-white shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 text-xs font-semibold">
              <Scale className="w-3.5 h-3.5" /> Crowdsourced Bargaining Guide (Illustrative MVP Data)
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold">Live “Nsukka Basket” Price Tracker</h2>
            <p className="text-xs sm:text-sm text-emerald-100/90">
              Know the real fair bargaining range at Ogige relocated stalls before leaving your lodge or sending a runner. The range is the
              middle 50% of the latest {totalReports.toLocaleString()} shopper reports, so one wild quote can't skew it.
            </p>
          </div>
          <button
            onClick={() => setReportFor(null)}
            className="inline-flex items-center justify-center gap-2 bg-clay-light hover:bg-[#C05818] text-white font-extrabold text-sm px-4 py-3 rounded-2xl shadow-lg transition shrink-0"
          >
            <TrendingUp className="w-4 h-4" /> Report Market Price
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search staples (garri, pepper, gas...)"
            aria-label="Search prices"
            className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-clay"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400" aria-label="Clear search">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {(['All', 'Dropped', 'Stable', 'Rising'] as TrendFilter[]).map((t) => (
            <button
              key={t}
              onClick={() => setTrend(t)}
              aria-pressed={trend === t}
              className={`px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap ${
                trend === t ? 'bg-forest text-amber-200' : 'bg-white border border-stone-200 text-stone-600'
              }`}
            >
              {t === 'All' ? 'All trends' : TREND_STYLE[t].label}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-stone-200 text-sm text-stone-500">
          No staples match. Priced something new today?{' '}
          <button onClick={() => setReportFor(null)} className="font-bold text-clay underline">
            Add it to the index
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rows.map(({ p, s }) => {
            const style = TREND_STYLE[s.trend];
            return (
              <article key={p.id} className="bg-white rounded-3xl p-5 shadow-sm border border-stone-200 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">{p.unit}</span>
                    <h3 className="text-base font-extrabold text-stone-900 mt-0.5">{p.item}</h3>
                  </div>
                  <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full border shrink-0 ${style.badge}`}>
                    {style.label}
                    {s.trend !== 'Stable' && ` ${Math.abs(Math.round(s.changePct * 100))}%`}
                  </span>
                </div>

                <div className="rounded-2xl bg-cream border border-stone-200/80 p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-stone-500 font-medium">Fair bargaining range</div>
                    <div className="text-lg sm:text-xl font-extrabold text-forest">
                      {formatNaira(s.low)} – {formatNaira(s.high)}
                    </div>
                    <div className="text-[11px] text-stone-500">Typical: {formatNaira(s.median)}</div>
                  </div>
                  <Sparkline values={s.series} color={style.color} label={`${p.item} price trend`} />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="text-[11px] text-stone-500 min-w-0">
                    <div className="inline-flex items-center gap-1 truncate max-w-full">
                      <MapPin className="w-3.5 h-3.5 text-clay shrink-0" /> <span className="truncate">{s.lastZone}</span>
                    </div>
                    <div>
                      {s.lastAt ? timeAgo(s.lastAt, now) : '—'} • {s.reports} report{s.reports === 1 ? '' : 's'}
                    </div>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      onClick={() => onAddToRunner(p, s.median)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-forest px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100"
                      title="Add to runner list at the typical price"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Runner
                    </button>
                    <button
                      onClick={() => setReportFor(p.id)}
                      className="text-xs font-bold text-clay px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100"
                    >
                      Update ₦
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ReportPriceModal open={reportFor !== undefined} initialPriceId={reportFor ?? null} onClose={() => setReportFor(undefined)} />
    </section>
  );
}

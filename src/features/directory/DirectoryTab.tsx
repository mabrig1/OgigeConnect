import { useMemo, useState } from 'react';
import { ArrowUpDown, Check, Copy, Heart, MessageCircle, Phone, Plus, Search, ShieldCheck, ShoppingBag, Sparkles, Star, Store, Trash2, X } from 'lucide-react';
import { CATEGORIES } from '../../data/seed';
import { filterTraders, type TraderSort } from '../../lib/search';
import { useStore, useToast } from '../../state/store';
import type { Trader } from '../../types';
import { RegisterShopModal } from './RegisterShopModal';
import { WhatsAppModal } from './WhatsAppModal';

interface Props {
  onSendRunner: (trader: Trader) => void;
}

export function DirectoryTab({ onSendRunner }: Props) {
  const { data, dispatch } = useStore();
  const { notify } = useToast();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState<TraderSort>('relevance');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [waTrader, setWaTrader] = useState<Trader | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const traders = useMemo(
    () => filterTraders(data.traders, { query, category, favoritesOnly, favorites: data.favorites, sort }),
    [data.traders, data.favorites, query, category, favoritesOnly, sort]
  );

  const copyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopied(phone);
      setTimeout(() => setCopied(null), 2000);
      notify(`Copied ${phone}`);
    } catch {
      notify(`Phone: ${phone}`, 'info');
    }
  };

  const removeTrader = (t: Trader) => {
    dispatch({ type: 'removeTrader', id: t.id });
    notify(`Removed "${t.name}"`, 'info', { label: 'Undo', onClick: () => dispatch({ type: 'addTrader', trader: t }) });
  };

  return (
    <section className="space-y-5">
      <div className="bg-gradient-to-r from-forest via-[#1B4D37] to-forest-light rounded-3xl p-5 sm:p-6 text-white shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Ogige Relocation Discovery Map
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-amber-50">Locate Your Trusted Ogige Market Vendor</h2>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              Stalls demolished for the New Bus Terminal moved across Gate B plazas, Aku Road, and Fen Park. Search by former line,
              trader name, or item—or send a vetted runner straight to their new shop.
            </p>
          </div>
          <button
            onClick={() => setRegisterOpen(true)}
            className="inline-flex items-center justify-center gap-2 bg-clay-light hover:bg-[#C25A1B] text-white font-bold text-sm px-4 py-3 rounded-2xl shadow-lg transition shrink-0 border border-amber-300/30"
          >
            <Plus className="w-4 h-4" /> Register Relocated Shop
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-4 shadow-sm border border-stone-200/80 space-y-3.5">
        <div className="relative">
          <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search trader, item (e.g. garri, phone screen), or old Ogige stall line..."
            aria-label="Search traders"
            className="w-full pl-11 pr-10 py-3 rounded-2xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-clay focus:bg-white transition"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700" aria-label="Clear search">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setFavoritesOnly((v) => !v)}
            aria-pressed={favoritesOnly}
            className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
              favoritesOnly ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-current' : ''}`} /> Saved ({data.favorites.length})
          </button>
          {['All', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
                category === cat ? 'bg-forest text-amber-100 shadow-sm' : 'bg-stone-100 text-stone-600 hover:bg-amber-50 hover:text-clay'
              }`}
            >
              {cat}
            </button>
          ))}
          <label className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-stone-500 shrink-0">
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span className="sr-only">Sort traders</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as TraderSort)} className="bg-transparent font-bold text-stone-700 focus:outline-none">
              <option value="relevance">Best match</option>
              <option value="rating">Top rated</option>
              <option value="name">A–Z</option>
            </select>
          </label>
        </div>
        <p className="text-[11px] text-stone-500">
          Showing {traders.length} of {data.traders.length} relocated traders
        </p>
      </div>

      {traders.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-stone-200 space-y-3">
          <Store className="w-10 h-10 text-stone-400 mx-auto" />
          <h3 className="text-base font-bold text-stone-800">
            {favoritesOnly && data.favorites.length === 0 ? 'No saved traders yet' : 'No relocated stalls matched your search'}
          </h3>
          <p className="text-xs text-stone-500 max-w-md mx-auto">
            {favoritesOnly && data.favorites.length === 0
              ? 'Tap the heart on a trader card to keep your regular vendors one tap away.'
              : 'Know where this trader moved? Help the Nsukka & UNN community find them by pinning their new landmark.'}
          </p>
          <button onClick={() => setRegisterOpen(true)} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-clay text-white text-xs font-bold">
            <Plus className="w-4 h-4" /> Add Relocated Shop
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {traders.map((trader) => {
            const fav = data.favorites.includes(trader.id);
            return (
              <article
                key={trader.id}
                className="bg-white rounded-3xl p-5 shadow-sm border border-stone-200/90 hover:border-amber-400 transition flex flex-col justify-between gap-4"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 text-clay-dark">{trader.category}</span>
                        {trader.verified ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-forest">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" /> Verified Stall
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-500">
                            {trader.userAdded ? 'Community Added • Pending Check' : 'Unverified'}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold text-stone-900 mt-1.5">{trader.name}</h3>
                      <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 mt-0.5">
                        <Star className="w-3.5 h-3.5 fill-current" /> {trader.rating.toFixed(1)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {trader.userAdded && (
                        <button onClick={() => removeTrader(trader)} className="p-2 rounded-xl text-stone-400 hover:text-red-600 hover:bg-red-50" aria-label={`Remove ${trader.name}`}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => dispatch({ type: 'toggleFavorite', id: trader.id })}
                        aria-pressed={fav}
                        aria-label={fav ? `Unsave ${trader.name}` : `Save ${trader.name}`}
                        className={`p-2 rounded-xl transition ${fav ? 'text-rose-600 bg-rose-50' : 'text-stone-400 hover:text-rose-600 hover:bg-rose-50'}`}
                      >
                        <Heart className={`w-5 h-5 ${fav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-cream border border-amber-200/70 p-3.5 space-y-2.5 text-xs">
                    <div className="flex items-start gap-2.5 text-stone-500">
                      <span className="px-1.5 py-0.5 rounded bg-stone-200 text-stone-600 font-bold text-[10px] uppercase shrink-0 mt-0.5">Was</span>
                      <span className="line-through decoration-stone-400">{trader.oldLocation}</span>
                    </div>
                    <div className="border-t border-dashed border-amber-300/70 pt-2.5 flex items-start gap-2.5">
                      <span className="px-1.5 py-0.5 rounded bg-forest text-amber-200 font-bold text-[10px] uppercase shrink-0 mt-0.5">Now</span>
                      <span className="font-bold text-forest leading-snug">{trader.newLocation}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {trader.specialties.map((spec) => (
                      <span key={spec} className="text-xs bg-stone-100 text-stone-700 px-2.5 py-1 rounded-xl font-medium">
                        {spec}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs text-stone-500 pt-1 gap-2">
                    <div className="flex items-center gap-2">
                      <a href={`tel:${trader.phone}`} className="inline-flex items-center gap-1.5 font-semibold text-stone-700 hover:text-clay">
                        <Phone className="w-3.5 h-3.5 text-clay" /> {trader.phone}
                      </a>
                      <button onClick={() => copyPhone(trader.phone)} className="text-stone-400 hover:text-clay" aria-label={`Copy ${trader.phone}`}>
                        {copied === trader.phone ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <span>{trader.openHours}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-stone-100">
                  <button
                    onClick={() => setWaTrader(trader)}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-forest border border-emerald-200 font-bold text-xs transition"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-700" /> Chat on WhatsApp
                  </button>
                  <button
                    onClick={() => onSendRunner(trader)}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-clay hover:bg-[#B24B1D] text-white font-bold text-xs shadow-sm transition"
                  >
                    <ShoppingBag className="w-4 h-4" /> Send Runner Here
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <RegisterShopModal open={registerOpen} onClose={() => setRegisterOpen(false)} />
      <WhatsAppModal
        trader={waTrader}
        onClose={() => setWaTrader(null)}
        onSendRunner={(t) => {
          setWaTrader(null);
          onSendRunner(t);
        }}
      />
    </section>
  );
}

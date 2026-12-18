import { useCallback, useState } from 'react';
import { Compass, Download, Info, Lock, MapPin, RefreshCw, ShoppingBag, Store, TrendingUp, Users, WifiOff, X, type LucideIcon } from 'lucide-react';
import { createSeedData } from './data/seed';
import { formatNaira } from './lib/format';
import { uid } from './lib/ids';
import { useHashTab } from './hooks/useHashTab';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useStore, useToast } from './state/store';
import { OrdersDrawer } from './components/OrdersDrawer';
import { Toasts } from './components/Toasts';
import { DirectoryTab } from './features/directory/DirectoryTab';
import { RunnerTab } from './features/runner/RunnerTab';
import { defaultDraft, useRunnerDraft } from './features/runner/draft';
import { ShareBagTab } from './features/sharebag/ShareBagTab';
import { PricesTab } from './features/prices/PricesTab';
import type { PriceItem, TabId, Trader } from './types';

const BANNER_KEY = 'ogigeconnect_banner_dismissed';

interface TabDef {
  id: TabId;
  label: string;
  short: string;
  icon: LucideIcon;
}

const TABS: TabDef[] = [
  { id: 'directory', label: 'Find My Trader', short: 'Traders', icon: Compass },
  { id: 'runner', label: 'Market Runner', short: 'Runner', icon: ShoppingBag },
  { id: 'sharebag', label: 'UNN Share-Bag', short: 'Share-Bag', icon: Users },
  { id: 'prices', label: 'Nsukka Basket', short: 'Prices ₦', icon: TrendingUp }
];

export default function App() {
  const { data, dispatch, persisted } = useStore();
  const { notify } = useToast();
  const [tab, setTab] = useHashTab();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useRunnerDraft();
  const [showBanner, setShowBanner] = useState(() => localStorage.getItem(BANNER_KEY) !== '1');
  const online = useOnlineStatus();
  const { canInstall, install } = useInstallPrompt();

  const active = data.orders.filter((o) => o.status === 'active');
  const lockedTotal = active.reduce((s, o) => s + o.totalLocked, 0);

  const badges: Record<TabId, string> = {
    directory: String(data.traders.length),
    runner: draft.items.length ? `${draft.items.length} items` : 'Errand',
    sharebag: `${data.pools.length} pools`,
    prices: 'Live ₦'
  };

  const sendRunnerTo = useCallback(
    (trader: Trader) => {
      setDraft((d) => ({
        ...d,
        vendor: { id: trader.id, name: trader.name, newLocation: trader.newLocation },
        notes: `Go directly to ${trader.name} at "${trader.newLocation}". Confirm their wholesale price before paying.`,
        items: d.items.length
          ? d.items
          : trader.specialties.slice(0, 1).map((s) => ({ id: uid('it'), name: s, qty: '1 Unit / Measure', targetPrice: 4000 }))
      }));
      setTab('runner');
      notify(`Runner routed to ${trader.name}`);
    },
    [setDraft, setTab, notify]
  );

  const addPriceToRunner = useCallback(
    (item: PriceItem, median: number) => {
      setDraft((d) =>
        d.items.some((i) => i.name === item.item)
          ? d
          : { ...d, items: [...d.items, { id: uid('it'), name: item.item, qty: item.unit, targetPrice: median }] }
      );
      notify(`Added ${item.item} to your runner list at ${formatNaira(median)}`, 'success', { label: 'View', onClick: () => setTab('runner') });
    },
    [setDraft, notify, setTab]
  );

  const resetDemo = () => {
    const before = data;
    dispatch({ type: 'reset', data: createSeedData() });
    setDraft(defaultDraft());
    notify('Demo data reset to the default Nsukka MVP state.', 'info', { label: 'Undo', onClick: () => dispatch({ type: 'reset', data: before }) });
  };

  const openOrders = () => setDrawerOpen(true);

  return (
    <div className="min-h-screen bg-cream text-stone-800 flex flex-col font-sans pb-24 md:pb-12">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] bg-white px-3 py-2 rounded-xl font-bold">
        Skip to content
      </a>
      <Toasts />

      {!online && (
        <div className="bg-stone-900 text-amber-100 text-xs px-4 py-2 flex items-center justify-center gap-2" role="status">
          <WifiOff className="w-4 h-4" /> You're offline — the app still works and your changes are saved on this device.
        </div>
      )}
      {!persisted && (
        <div className="bg-red-100 text-red-900 text-xs px-4 py-2 text-center" role="alert">
          Storage is full or blocked — recent changes may not survive a reload. Clear old order history or voice notes.
        </div>
      )}

      {showBanner && (
        <div className="bg-amber-100/90 border-b border-amber-300/80 px-4 py-2 text-xs text-amber-950">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-clay shrink-0" />
              <span>
                <strong>MVP Prototype Notice:</strong> trader profiles, stall numbers, and staple prices are{' '}
                <span className="underline decoration-amber-600 font-semibold">illustrative demo data</span> modeled for Ogige Market & UNN. Escrow
                and runners are simulated. Changes save locally in your browser.
              </span>
            </div>
            <div className="flex items-center gap-3 ml-auto">
              <button onClick={resetDemo} className="inline-flex items-center gap-1 text-clay hover:text-amber-900 font-semibold underline">
                <RefreshCw className="w-3 h-3" /> Reset Demo
              </button>
              <button
                onClick={() => {
                  setShowBanner(false);
                  localStorage.setItem(BANNER_KEY, '1');
                }}
                className="text-amber-800 hover:text-amber-950 p-0.5"
                aria-label="Dismiss notice"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 bg-forest text-white shadow-lg border-b border-emerald-900">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-clay-light to-[#B64618] flex items-center justify-center shadow-inner border border-amber-300/30 shrink-0">
              <Store className="w-6 h-6 text-amber-50" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-amber-50 truncate">OgigeConnect</h1>
                <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 hidden sm:inline-block">
                  Ahia Nsukka
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-emerald-100/90 truncate mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate font-medium">Nsukka • New Terminal & Relocated Zones</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canInstall && (
              <button
                onClick={async () => {
                  if (await install()) notify('OgigeConnect installed on your home screen!');
                }}
                className="hidden sm:inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs px-3 py-2 rounded-xl"
              >
                <Download className="w-4 h-4" /> Install App
              </button>
            )}
            <button
              onClick={openOrders}
              className="relative flex items-center gap-2.5 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/80 px-3.5 py-2 rounded-2xl transition shadow-sm"
              aria-label={`Open escrow orders: ${active.length} active, ${formatNaira(lockedTotal)} locked`}
            >
              <div className="relative">
                <Lock className="w-4 h-4 text-amber-400" />
                {active.length > 0 && <span className="absolute -top-1.5 -right-1.5 w-2.5 h-2.5 rounded-full bg-[#E06D2B] ring-2 ring-emerald-950 animate-pulse" />}
              </div>
              <div className="text-left">
                <div className="text-[10px] uppercase tracking-wider text-emerald-300 font-semibold leading-none">Escrow ({active.length})</div>
                <div className="text-xs sm:text-sm font-bold text-amber-300 leading-tight mt-0.5">{formatNaira(lockedTotal)}</div>
              </div>
            </button>
          </div>
        </div>

        <nav className="hidden md:block bg-forest-dark border-t border-emerald-800/60" aria-label="Sections">
          <div className="max-w-5xl mx-auto px-4 flex items-center gap-2 py-2">
            {TABS.map((t) => {
              const Icon = t.icon;
              const isActive = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                    isActive ? 'bg-clay text-white shadow-md' : 'text-emerald-100/80 hover:bg-emerald-900/60 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full ${isActive ? 'bg-black/25 text-amber-100' : 'bg-emerald-950 text-emerald-300'}`}>{badges[t.id]}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main id="main" className="flex-1 max-w-5xl w-full mx-auto px-4 pt-5">
        {canInstall && (
          <button
            onClick={() => void install()}
            className="sm:hidden w-full mb-4 flex items-center justify-center gap-2 bg-amber-100 border border-amber-300 text-clay-dark font-bold text-xs py-2.5 rounded-2xl"
          >
            <Download className="w-4 h-4" /> Install OgigeConnect — works offline at the market
          </button>
        )}
        {tab === 'directory' && <DirectoryTab onSendRunner={sendRunnerTo} />}
        {tab === 'runner' && <RunnerTab draft={draft} setDraft={setDraft} onOrderPlaced={openOrders} />}
        {tab === 'sharebag' && <ShareBagTab onOrderPlaced={openOrders} />}
        {tab === 'prices' && <PricesTab onAddToRunner={addPriceToRunner} />}
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-stone-200 shadow-2xl px-2 pt-1.5 pb-safe" aria-label="Sections">
        <div className="grid grid-cols-4 gap-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            const isActive = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition ${
                  isActive ? 'bg-forest text-amber-300 font-bold' : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] mt-0.5">{t.short}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <OrdersDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}

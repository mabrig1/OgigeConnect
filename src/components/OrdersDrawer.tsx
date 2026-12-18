import { useState } from 'react';
import { Ban, Eye, EyeOff, Lock, Package, Scale, Truck, X } from 'lucide-react';
import { FINAL_STEP, ORDER_STEPS } from '../data/seed';
import { formatNaira, timeAgo } from '../lib/format';
import { canCancel, refundFor } from '../state/reducer';
import { useStore, useToast } from '../state/store';
import { useNow } from '../hooks/useNow';
import type { Order } from '../types';
import { Modal } from './Modal';
import { VoiceNotePlayer } from './VoiceNotePlayer';

type View = 'active' | 'history';

/** Simulated runner spend: 85–98% of the goods cap, rounded to ₦50. */
const simulateSpend = (cap: number) => Math.round((cap * (0.85 + Math.random() * 0.13)) / 50) * 50;

export function OrdersDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, dispatch } = useStore();
  const [view, setView] = useState<View>('active');
  const active = data.orders.filter((o) => o.status === 'active');
  const history = data.orders.filter((o) => o.status !== 'active');
  const list = view === 'active' ? active : history;

  return (
    <Modal
      open={open}
      onClose={onClose}
      variant="drawer"
      title="Escrow orders"
      header={
        <div className="bg-forest text-white px-5 pt-4 pb-3 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Lock className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="font-extrabold text-base">Escrow Orders & Delivery PINs</h3>
                <p className="text-xs text-emerald-200">Funds stay locked until you verify your 4-digit PIN at your gate</p>
              </div>
            </div>
            <button data-close onClick={onClose} className="p-2 rounded-xl bg-emerald-900/80 text-amber-100 hover:bg-emerald-800" aria-label="Close">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex gap-1 bg-emerald-950/60 rounded-xl p-1" role="tablist">
            {(['active', 'history'] as View[]).map((v) => (
              <button
                key={v}
                role="tab"
                aria-selected={view === v}
                onClick={() => setView(v)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold ${view === v ? 'bg-amber-400 text-stone-950' : 'text-emerald-100'}`}
              >
                {v === 'active' ? `Active (${active.length})` : `History (${history.length})`}
              </button>
            ))}
          </div>
        </div>
      }
    >
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {list.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-stone-200 space-y-2">
            <Package className="w-10 h-10 text-stone-400 mx-auto" />
            <div className="font-bold text-stone-800">{view === 'active' ? 'No active escrow orders' : 'No finished orders yet'}</div>
            <p className="text-xs text-stone-500">Dispatch a Market Runner or join a UNN Share-Bag pool to track live delivery here.</p>
          </div>
        ) : (
          list.map((o) => <OrderCard key={o.id} order={o} />)
        )}
        {view === 'history' && history.length > 0 && (
          <button onClick={() => dispatch({ type: 'clearFinished' })} className="w-full text-xs font-bold text-stone-500 hover:text-red-700 py-2">
            Clear order history
          </button>
        )}
      </div>
    </Modal>
  );
}

function OrderCard({ order }: { order: Order }) {
  const { data, dispatch } = useStore();
  const { notify } = useToast();
  const now = useNow();
  const [showPin, setShowPin] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const released = order.status === 'released';
  const cancelled = order.status === 'cancelled';
  const refund = refundFor(order);
  const pool = order.poolId ? data.pools.find((p) => p.id === order.poolId) : undefined;
  const waitingForPool = order.type === 'sharebag' && order.step === 0 && !!pool && pool.participants.length < pool.totalSlots;
  const cancellable = canCancel(order, data.pools);

  const advance = () => {
    dispatch({
      type: 'advanceOrder',
      id: order.id,
      now: new Date().toISOString(),
      actualSpend: order.type === 'runner' && order.goodsCap ? simulateSpend(order.goodsCap) : undefined
    });
  };

  const release = () => {
    if (pinInput.trim() !== order.pin) {
      setPinError(true);
      notify('Incorrect PIN. Check the PIN on this card and try again.', 'error');
      return;
    }
    dispatch({ type: 'releaseOrder', id: order.id, now: new Date().toISOString() });
    notify(
      refund > 0
        ? `PIN confirmed! ${formatNaira(order.totalLocked - refund)} released, ${formatNaira(refund)} refunded to you.`
        : `PIN confirmed! ${formatNaira(order.totalLocked)} released from escrow.`
    );
  };

  const cancel = () => {
    if (!confirmCancel) {
      setConfirmCancel(true);
      setTimeout(() => setConfirmCancel(false), 4000);
      return;
    }
    dispatch({ type: 'cancelOrder', id: order.id, now: new Date().toISOString() });
    notify(`${order.id} cancelled — ${formatNaira(order.totalLocked)} refunded from escrow.`, 'info');
  };

  return (
    <article className={`bg-white rounded-3xl p-4 shadow-sm border space-y-3.5 ${released ? 'border-emerald-300' : cancelled ? 'border-stone-300 opacity-75' : 'border-amber-300'}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700">{order.id}</span>
            <span className="text-[11px] text-stone-400">{timeAgo(order.createdAt, now)}</span>
          </div>
          <h4 className="font-extrabold text-sm text-stone-900 mt-1">{order.title}</h4>
        </div>
        <div className="text-right shrink-0">
          <div className="text-sm font-extrabold text-forest">{formatNaira(order.totalLocked)}</div>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              released ? 'bg-emerald-100 text-emerald-800' : cancelled ? 'bg-stone-200 text-stone-600' : 'bg-amber-100 text-amber-900'
            }`}
          >
            {released ? 'Escrow Released' : cancelled ? 'Cancelled • Refunded' : 'Locked in Escrow'}
          </span>
        </div>
      </div>

      <div className="text-xs text-stone-600 bg-stone-50 p-3 rounded-2xl space-y-1">
        <div>
          <strong>Items:</strong> {order.itemsSummary}
        </div>
        {order.notes && (
          <div>
            <strong>Notes:</strong> {order.notes}
          </div>
        )}
        <div>
          <strong>Drop-off:</strong> {order.deliveryZone}
        </div>
        <div>
          <strong>Assigned:</strong> {order.runnerName}
        </div>
        {order.voiceNote && (
          <div className="pt-1">
            <VoiceNotePlayer note={order.voiceNote} compact />
          </div>
        )}
      </div>

      {!cancelled && (
        <>
          {!released && (
            <div className="rounded-2xl bg-forest text-white p-3.5 flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-emerald-200 font-semibold">Your gate delivery release PIN</div>
                <div className="text-xs text-amber-100">Give runner only after inspecting items</div>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-xl font-black tracking-widest bg-emerald-950 px-3.5 py-1.5 rounded-xl text-amber-300 border border-amber-400/40 tabular-nums" aria-live="polite">
                  {showPin ? order.pin : '••••'}
                </div>
                <button onClick={() => setShowPin((v) => !v)} className="p-1.5 rounded-lg bg-emerald-900 text-amber-200" aria-label={showPin ? 'Hide PIN' : 'Show PIN'}>
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <ol className="space-y-2 pt-1">
            {ORDER_STEPS.map((st) => {
              const done = order.step >= st.step;
              const current = order.step === st.step;
              return (
                <li key={st.step} className="flex items-start gap-2.5 text-xs">
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold ${
                      done ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-500'
                    }`}
                  >
                    {done ? '✓' : st.step + 1}
                  </div>
                  <div className="flex-1">
                    <div className={`font-bold ${current && !released ? 'text-clay' : done ? 'text-stone-900' : 'text-stone-400'}`}>{st.label}</div>
                    {current && (
                      <div className="text-[11px] text-stone-500">
                        {st.step === 0 && waitingForPool
                          ? `Waiting for ${pool!.totalSlots - pool!.participants.length} more student(s) to join the pool.`
                          : st.desc}{' '}
                        <span className="text-stone-400">• {timeAgo(order.updatedAt, now)}</span>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          {order.step >= 2 && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-emerald-700" /> Verified scale & stall receipt logged
                </span>
                <span className="text-[11px] font-bold text-emerald-700">Checked ✓</span>
              </div>
              {order.actualSpend != null && order.goodsCap != null && (
                <div className="flex justify-between text-[11px]">
                  <span>
                    Spent {formatNaira(order.actualSpend)} of {formatNaira(order.goodsCap)} cap
                  </span>
                  <span className="font-extrabold">
                    {released ? 'Refunded' : 'Refund on release'}: {formatNaira(refund)}
                  </span>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {order.status === 'active' && (
        <div className="pt-2 border-t border-stone-100 space-y-2.5">
          {order.step < FINAL_STEP - 1 ? (
            <button
              onClick={advance}
              disabled={waitingForPool}
              className="w-full py-2.5 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 disabled:opacity-50 disabled:cursor-not-allowed text-clay-dark font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              <Truck className="w-4 h-4" />
              {waitingForPool ? 'Waiting for pool to fill' : `Simulate next step (${ORDER_STEPS[order.step + 1]?.label})`}
            </button>
          ) : (
            <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3 space-y-2">
              <label htmlFor={`pin-${order.id}`} className="block text-xs font-bold text-stone-800">
                Runner is at your gate! Inspect your items, then enter your 4-digit PIN to release escrow:
              </label>
              <div className="flex gap-2">
                <input
                  id={`pin-${order.id}`}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={4}
                  placeholder="••••"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value.replace(/\D/g, ''));
                    setPinError(false);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && release()}
                  aria-invalid={pinError}
                  className={`flex-1 min-w-0 px-3 py-2 rounded-xl bg-white border text-sm font-extrabold tracking-widest text-center ${pinError ? 'border-red-500' : 'border-stone-300'}`}
                />
                <button
                  onClick={release}
                  disabled={pinInput.length !== 4}
                  className="px-4 py-2 rounded-xl bg-forest hover:bg-emerald-900 disabled:opacity-50 text-amber-200 font-extrabold text-xs"
                >
                  Confirm & Release
                </button>
              </div>
            </div>
          )}
          {cancellable && (
            <button onClick={cancel} className={`w-full text-xs font-bold py-2 rounded-xl flex items-center justify-center gap-1.5 ${confirmCancel ? 'bg-red-600 text-white' : 'text-red-700 hover:bg-red-50'}`}>
              <Ban className="w-3.5 h-3.5" /> {confirmCancel ? 'Tap again to cancel & refund' : order.type === 'runner' ? 'Cancel errand (full refund)' : 'Leave pool (full refund)'}
            </button>
          )}
        </div>
      )}
    </article>
  );
}

import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { useToast } from '../state/store';

export function Toasts() {
  const { toasts, dismiss } = useToast();
  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:w-96 z-[60] space-y-2" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.kind === 'error' ? 'alert' : 'status'}
          className={`px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-3 text-sm font-medium animate-pop ${
            t.kind === 'error'
              ? 'bg-red-900 text-amber-50 border-red-700'
              : t.kind === 'info'
                ? 'bg-stone-800 text-amber-50 border-stone-600'
                : 'bg-forest text-amber-50 border-emerald-700'
          }`}
        >
          {t.kind === 'error' ? (
            <CircleAlert className="w-5 h-5 text-amber-300 shrink-0" />
          ) : t.kind === 'info' ? (
            <Info className="w-5 h-5 text-amber-300 shrink-0" />
          ) : (
            <CircleCheck className="w-5 h-5 text-amber-400 shrink-0" />
          )}
          <span className="flex-1">{t.message}</span>
          {t.action && (
            <button
              onClick={() => {
                t.action?.onClick();
                dismiss(t.id);
              }}
              className="text-amber-300 font-extrabold underline underline-offset-2 hover:text-white"
            >
              {t.action.label}
            </button>
          )}
          <button onClick={() => dismiss(t.id)} className="text-amber-200 hover:text-white" aria-label="Dismiss">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

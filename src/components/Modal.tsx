import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  /** 'dialog' centres the panel; 'drawer' slides it in from the right */
  variant?: 'dialog' | 'drawer';
  header?: ReactNode;
  className?: string;
}

/** Accessible modal: Esc closes, focus moves in and is restored, background scroll is locked. */
export function Modal({ open, onClose, title, subtitle, children, variant = 'dialog', header, className = '' }: ModalProps) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusable = panel.current?.querySelector<HTMLElement>('input, textarea, select, button:not([data-close])');
    (focusable ?? panel.current)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panel.current) {
        const items = panel.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])'
        );
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const isDrawer = variant === 'drawer';
  return (
    <div
      className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex ${isDrawer ? 'justify-end' : 'items-end sm:items-center justify-center sm:p-4'}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={
          isDrawer
            ? `bg-cream w-full max-w-lg h-full flex flex-col shadow-2xl overflow-hidden animate-slide-in ${className}`
            : `bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md shadow-2xl max-h-[92vh] overflow-y-auto animate-pop ${className}`
        }
      >
        {header ?? (
          <div className="flex items-start justify-between gap-3 p-6 pb-0">
            <div>
              <h3 id={titleId} className="text-lg font-extrabold text-stone-900">
                {title}
              </h3>
              {subtitle && <p className="text-xs text-stone-500 mt-0.5">{subtitle}</p>}
            </div>
            <button data-close onClick={onClose} className="p-1.5 rounded-xl bg-stone-100 text-stone-600 hover:bg-stone-200" aria-label="Close">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        {header && (
          <span id={titleId} className="sr-only">
            {title}
          </span>
        )}
        {children}
      </div>
    </div>
  );
}

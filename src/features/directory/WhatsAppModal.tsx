import { useEffect, useState } from 'react';
import { MessageCircle, ShoppingBag, X } from 'lucide-react';
import { Modal } from '../../components/Modal';
import { waLink } from '../../lib/phone';
import type { Trader } from '../../types';

interface Props {
  trader: Trader | null;
  onClose: () => void;
  onSendRunner: (t: Trader) => void;
}

export function WhatsAppModal({ trader, onClose, onSendRunner }: Props) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (trader) {
      setMessage(
        `Ndewo ${trader.name}! I found your relocated shop (${trader.newLocation}) on OgigeConnect. Are you open right now? I want to ask about prices for: `
      );
    }
  }, [trader]);

  if (!trader) return null;
  return (
    <Modal
      open
      onClose={onClose}
      title={`Chat with ${trader.name}`}
      header={
        <div className="bg-[#075E54] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-5 h-5 text-emerald-300" />
            <div>
              <h3 className="font-bold text-sm">{trader.name}</h3>
              <p className="text-[11px] text-emerald-100">
                {trader.verified ? 'Verified Relocated Vendor' : 'Community Listing'} • {trader.phone}
              </p>
            </div>
          </div>
          <button data-close onClick={onClose} className="p-1 rounded-lg bg-white/10 text-white" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>
      }
    >
      <div className="p-5 bg-[#ECE5DD] space-y-3">
        <div className="bg-white rounded-2xl p-3 text-xs text-stone-600 shadow-xs">
          <strong>New Landmark:</strong> {trader.newLocation}
        </div>
        <div className="bg-[#DCF8C6] rounded-2xl p-3 shadow-xs space-y-1.5">
          <label htmlFor="wa-msg" className="block text-[11px] font-bold text-emerald-900">
            Pre-filled WhatsApp Inquiry (Editable):
          </label>
          <textarea
            id="wa-msg"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full bg-white/80 rounded-xl p-2 text-xs text-stone-800 border border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <a
            href={waLink(trader.whatsapp, message)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="py-3 px-4 rounded-2xl bg-[#25D366] hover:bg-emerald-500 text-stone-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm"
          >
            <MessageCircle className="w-4 h-4" /> Open WhatsApp
          </a>
          <button
            onClick={() => onSendRunner(trader)}
            className="py-3 px-4 rounded-2xl bg-forest text-amber-200 font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4" /> Send Runner Instead
          </button>
        </div>
      </div>
    </Modal>
  );
}

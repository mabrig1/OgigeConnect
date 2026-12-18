/** Normalises a Nigerian phone number to local 0XXXXXXXXXX form, or null if invalid. */
export function normaliseNgPhone(input: string): string | null {
  let digits = input.replace(/\D/g, '');
  if (digits.startsWith('234')) digits = `0${digits.slice(3)}`;
  if (digits.length === 10 && /^[789]/.test(digits)) digits = `0${digits}`;
  return /^0[789][01]\d{8}$/.test(digits) ? digits : null;
}

/** Local 0XXXXXXXXXX -> international 234XXXXXXXXXX for wa.me links. */
export const toWhatsApp = (local: string): string =>
  local.startsWith('0') ? `234${local.slice(1)}` : local;

export const waLink = (number: string | null, text: string): string =>
  `https://wa.me/${number ?? ''}?text=${encodeURIComponent(text)}`;

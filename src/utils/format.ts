export const WHATSAPP_NUMBER = '51987654321';

export function formatPEN(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppUrlTo(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return buildWhatsAppUrl(message);
  const normalized = digits.length === 9 ? `51${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function getTomorrowDateISO(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().split('T')[0];
}

export function getTodayDateISO(): string {
  return new Date().toISOString().split('T')[0];
}

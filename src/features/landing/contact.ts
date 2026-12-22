export function whatsAppUrl(message: string): string {
  const configured = import.meta.env.VITE_WHATSAPP_NUMBER?.replace(/\D/g, '');
  const number = configured || '254700000000';
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

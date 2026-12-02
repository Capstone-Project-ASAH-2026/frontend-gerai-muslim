export const AGE_RANGES = [
  { value: '0-3 Tahun', label: '0–3 Tahun', subtitle: 'Bayi & Balita' },
  { value: '4-6 Tahun', label: '4–6 Tahun', subtitle: 'PAUD & TK' },
  { value: '7-12 Tahun', label: '7–12 Tahun', subtitle: 'Usia SD' },
  { value: '13+ Tahun', label: '13+ Tahun', subtitle: 'Remaja' },
  { value: 'Parenting & Umum', label: 'Parenting', subtitle: 'Orang Tua & Guru' },
];

export function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function calculateDiscountPercent(price, discountPrice) {
  const normal = Number(price) || 0;
  const sale = Number(discountPrice) || 0;
  if (!normal || !sale || sale >= normal) return 0;
  return Math.round(((normal - sale) / normal) * 100);
}

export function isValidIndonesianPhone(phone) {
  if (typeof phone !== 'string') return false;
  const trimmed = phone.trim();
  if (!trimmed || /[a-zA-Z]/.test(trimmed)) return false;
  if (!/^[0-9+\-\s()]+$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 15;
}

export function formatDateTime(isoString) {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

const inrFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 });

/** Paise -> "₹1,234.50". Money is always integer paise on the wire. */
export const inr = (paise: number) => inrFormat.format(paise / 100);
export const toPaise = (rupees: string | number) => Math.round(Number(rupees) * 100);
export const percent = (ratio: number) => `${(ratio * 100).toFixed(ratio > 0 && ratio < 0.1 ? 1 : 0)}%`;

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function describeFrequency(s: { frequency: string; weekdays: number[] }) {
  if (s.frequency === 'daily') return 'daily';
  if (s.frequency === 'alternate') return 'alternate days';
  return s.weekdays.map((d) => WEEKDAYS[d]).join(', ');
}

export const istDateTime = (ms: number) =>
  new Date(ms).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true });

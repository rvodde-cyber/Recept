export function pctKomma(x: number): string {
  const n = Math.round(x * 10) / 10;
  const s = n.toFixed(1).replace('.', ',');
  return `${s}%`;
}

export function formatIndex(n: number): string {
  return String(Math.round(n));
}
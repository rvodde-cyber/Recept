export const RODE_DRAAD_MAX = 300;

export const RODE_DRAAD_VRAGEN = [
  'Zien jullie een rode draad in jullie besluiten? Welke?',
  'Zijn jullie het daarmee eens? Past dit bij hoe jullie willen werken?',
  'Wat zouden jullie in een echte organisatie anders doen?',
] as const;

export function sliceRodeDraadAntwoord(value: string): string {
  return value.slice(0, RODE_DRAAD_MAX);
}

export function normalizeRodeDraadAntwoorden(raw: readonly string[] | undefined): string[] {
  const n = RODE_DRAAD_VRAGEN.length;
  return Array.from({ length: n }, (_, i) => sliceRodeDraadAntwoord(typeof raw?.[i] === 'string' ? raw[i]! : ''));
}

export function heeftRodeDraadAntwoord(antwoorden: readonly string[]): boolean {
  return antwoorden.some((a) => a.trim());
}
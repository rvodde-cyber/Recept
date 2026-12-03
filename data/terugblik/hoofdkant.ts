import type { TerugblikKant } from '../../src/game/terugblik/types';

/**
 * Tijdelijke ontwerpkeuze (Richard, dec 2026): één hoofdkant per interventiekaart voor telling
 * regels/resultaat. Mens telt breder (zie `tellingenVoorKeuzes` in regels.ts).
 * Twijfelgevallen: a2-1-3, a3-2-1, a5-2-3 — nader bevestigen.
 */
export const INTERVENTIE_HOOFDKANT: Record<string, Exclude<TerugblikKant, 'evenwicht'>> = {
  'a1-1-1': 'regels',
  'a1-1-2': 'mens',
  'a1-1-3': 'mens',
  'a1-1-4': 'resultaat',
  'a1-2-1': 'mens',
  'a1-2-2': 'resultaat',
  'a1-2-3': 'resultaat',
  'a1-2-4': 'mens',
  'a2-1-1': 'regels',
  'a2-1-2': 'mens',
  'a2-1-3': 'regels',
  'a2-1-4': 'resultaat',
  'a2-2-1': 'regels',
  'a2-2-2': 'resultaat',
  'a2-2-3': 'mens',
  'a2-2-4': 'regels',
  'a3-1-1': 'resultaat',
  'a3-1-2': 'regels',
  'a3-1-3': 'resultaat',
  'a3-1-4': 'mens',
  'a3-2-1': 'regels',
  'a3-2-2': 'resultaat',
  'a3-2-3': 'mens',
  'a3-2-4': 'resultaat',
  'a5-1-1': 'regels',
  'a5-1-2': 'resultaat',
  'a5-1-3': 'mens',
  'a5-1-4': 'regels',
  'a5-2-1': 'mens',
  'a5-2-2': 'resultaat',
  'a5-2-3': 'mens',
  'a5-2-4': 'mens',
};

/** A4 demo: hoofdkant voor regels/resultaat-telling; mens blijft via `DEMO_A4_KANTEN`. */
export const DEMO_A4_HOOFDKANT: Record<string, Exclude<TerugblikKant, 'evenwicht'>> = {
  B: 'regels',
  C: 'resultaat',
  D: 'mens',
  E: 'mens',
  F: 'mens',
  G: 'resultaat',
  H: 'mens',
  I: 'mens',
  J: 'regels',
};

export function hoofdkantVoorKaart(
  episode: 1 | 2 | 3 | 4 | 5,
  cardId: string,
): Exclude<TerugblikKant, 'evenwicht'> | undefined {
  if (episode === 4) return DEMO_A4_HOOFDKANT[cardId];
  return INTERVENTIE_HOOFDKANT[cardId];
}
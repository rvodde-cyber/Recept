/** Kantlijn-opmerkingen Lies bij betrokkenheid (A1 kasboek). Richard keurt teksten goed. */

export const BETROKKENHEID_BANDEN = [
  { max: 39, tekst: 'De jongens zijn stil de laatste tijd.' },
  { min: 40, max: 59, tekst: 'Het gaat wel, maar het is niet zoals het was.' },
  { min: 60, max: 79, tekst: 'Er wordt weer gelachen op de vloer.' },
  { min: 80, tekst: 'Keileuk sfeer. Iedereen doet mee.' },
] as const;

export function liesOpmerkingBetrokkenheid(betr: number): string {
  if (betr < 40) return BETROKKENHEID_BANDEN[0].tekst;
  if (betr <= 59) return BETROKKENHEID_BANDEN[1].tekst;
  if (betr <= 79) return BETROKKENHEID_BANDEN[2].tekst;
  return BETROKKENHEID_BANDEN[3].tekst;
}
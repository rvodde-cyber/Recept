import type { PeriodKey } from '../../themes/periods';

/** Weergave: 1 budgetpunt in de motor = 100.000 gulden of 100.000 euro (Richard, 3 dec 2026). */
export const PUNT_WAARDE = 100_000;

/** Gulden in 1984 en 1996; euro vanaf 2009 (1 gulden = 1 euro in het spel, geen FX). */
export function muntIsGulden(periodKey: PeriodKey): boolean {
  return periodKey === '1984' || periodKey === '1996';
}

export type FormatBedragVariant = 'standaard' | 'kasboek' | 'symbool';

function formatDuizendtallen(absBedrag: number): string {
  return String(absBedrag).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Zet motor-punten om naar het weergegeven bedrag. */
export function bedragUitPunten(punten: number): number {
  return punten * PUNT_WAARDE;
}

/**
 * Toegankelijke benaming voor schermlezers (geen symbool).
 */
export function formatBedragToegankelijk(punten: number, periodKey: PeriodKey): string {
  const teken = punten < 0 ? 'min ' : '';
  const n = formatDuizendtallen(bedragUitPunten(Math.abs(punten)));
  if (muntIsGulden(periodKey)) {
    return `${teken}${n} gulden`;
  }
  return `${teken}${n} euro`;
}

/**
 * Formatteert budget/interventiekosten in punten volgens het tijdperk (alleen weergave).
 */
export function formatBedrag(
  punten: number,
  periodKey: PeriodKey,
  variant: FormatBedragVariant = 'standaard',
): string {
  const teken = punten < 0 ? '−' : '';
  const n = formatDuizendtallen(bedragUitPunten(Math.abs(punten)));

  if (muntIsGulden(periodKey)) {
    if (variant === 'kasboek') {
      return `${teken}f ${n},–`;
    }
    if (variant === 'symbool') {
      return `${teken}f ${n}`;
    }
    return `${teken}${n} gulden`;
  }

  return `${teken}€ ${n}`;
}
import { describe, expect, it } from 'vitest';
import {
  PUNT_WAARDE,
  formatBedrag,
  formatBedragToegankelijk,
  bedragUitPunten,
  muntIsGulden,
} from './formatBedrag';

describe('formatBedrag — muntregel', () => {
  const punten = 8;

  it('PUNT_WAARDE = 1000', () => {
    expect(PUNT_WAARDE).toBe(1000);
    expect(bedragUitPunten(8)).toBe(8000);
  });

  it('(a) 1984 en 1996 gulden; 2009, 2026, 2036 euro', () => {
    expect(formatBedrag(8, '1984')).toBe('8.000 gulden');
    expect(formatBedrag(8, '1996')).toBe('8.000 gulden');
    expect(formatBedrag(8, '1984', 'kasboek')).toBe('f 8.000,–');
    expect(formatBedrag(3, '1984', 'kasboek')).toBe('f 3.000,–');
    expect(formatBedrag(8, '2009')).toBe('€ 8.000');
    expect(formatBedrag(8, '2026')).toBe('€ 8.000');
    expect(formatBedrag(8, '2036')).toBe('€ 8.000');
    expect(muntIsGulden('1984')).toBe(true);
    expect(muntIsGulden('2009')).toBe(false);
  });

  it('(b) zelfde motor-punten, geen FX — overal 8.000 in de tekst', () => {
    for (const key of ['1984', '1996', '2009', '2026', '2036'] as const) {
      const s = formatBedrag(punten, key);
      expect(s).toMatch(/8\.000/);
      expect(s).not.toMatch(/16\.000|omreken/i);
    }
    expect(formatBedrag(8, '1984', 'symbool')).toBe('f 8.000');
  });

  it('toegankelijke benaming', () => {
    expect(formatBedragToegankelijk(8, '1984')).toBe('8.000 gulden');
    expect(formatBedragToegankelijk(8, '2009')).toBe('8.000 euro');
  });

  it('negatief bedrag', () => {
    expect(formatBedrag(-3, '2009')).toBe('−€ 3.000');
    expect(formatBedrag(-3, '1984', 'kasboek')).toBe('−f 3.000,–');
  });
});
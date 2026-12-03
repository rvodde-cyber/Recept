import { describe, expect, it } from 'vitest';
import {
  PUNT_WAARDE,
  formatBedrag,
  formatBedragToegankelijk,
  bedragUitPunten,
  muntIsGulden,
} from './formatBedrag';

describe('formatBedrag — muntregel', () => {
  const PERIODS = ['1984', '1996', '2009', '2026', '2036'] as const;

  it('PUNT_WAARDE = 100000', () => {
    expect(PUNT_WAARDE).toBe(100_000);
    expect(bedragUitPunten(8)).toBe(800_000);
    expect(bedragUitPunten(3)).toBe(300_000);
    expect(bedragUitPunten(5)).toBe(500_000);
  });

  it('per tijdperk: gulden vs euro', () => {
    expect(formatBedrag(8, '1984')).toBe('800.000 gulden');
    expect(formatBedrag(8, '1996')).toBe('800.000 gulden');
    expect(formatBedrag(8, '1984', 'kasboek')).toBe('f 800.000,–');
    expect(formatBedrag(3, '1984', 'kasboek')).toBe('f 300.000,–');
    expect(formatBedrag(8, '2009')).toBe('€ 800.000');
    expect(formatBedrag(8, '2026')).toBe('€ 800.000');
    expect(formatBedrag(8, '2036')).toBe('€ 800.000');
    expect(muntIsGulden('1984')).toBe(true);
    expect(muntIsGulden('2009')).toBe(false);
  });

  it('(b) zelfde motor-punten, geen FX — overal 800.000 in de tekst', () => {
    for (const key of PERIODS) {
      const s = formatBedrag(8, key);
      expect(s).toContain('800.000');
    }
    expect(formatBedrag(8, '1984', 'symbool')).toBe('f 800.000');
  });

  it('toegankelijk', () => {
    expect(formatBedragToegankelijk(8, '1984')).toBe('800.000 gulden');
    expect(formatBedragToegankelijk(8, '2009')).toBe('800.000 euro');
  });

  it('negatief', () => {
    expect(formatBedrag(-3, '2009')).toBe('−€ 300.000');
    expect(formatBedrag(-3, '1984', 'kasboek')).toBe('−f 300.000,–');
  });
});
import { describe, expect, it } from 'vitest';
import { berekenVerschil, startVanDitDeelTekst, verschilStripZichtbaar, vergelijkLabel } from '../../src/components/instrument/verschil';

describe('verschilStripZichtbaar', () => {
  it('start van dit deel → alleen start', () => {
    expect(verschilStripZichtbaar(startVanDitDeelTekst())).toEqual({ line: 'start' });
  });

  it('pijl en sub', () => {
    const info = berekenVerschil('productiviteit', 55, 50, vergelijkLabel('start'));
    const strip = verschilStripZichtbaar(info);
    expect(strip.line).toMatch(/^[▲▼]/);
    expect(strip.sub).toBeTruthy();
    expect(strip.sub).not.toContain('start van dit deel');
  });
});
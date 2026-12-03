import { describe, expect, it } from 'vitest';
import {
  isLaatsteRondeUitkomst,
  uitkomstEindeKnopLabel,
  uitkomstEindeTaskBarSub,
  uitkomstFilmKind,
  uitkomstInterventieKop,
} from './uitkomstEindeCopy';

describe('uitkomstEindeCopy', () => {
  it('(a) ronde 1 van twee rondes: Einde van ronde 1', () => {
    expect(uitkomstEindeKnopLabel(1, 2)).toBe('Einde van ronde 1');
    expect(isLaatsteRondeUitkomst(1, 2)).toBe(false);
    expect(uitkomstFilmKind(1, 2)).toBe('slot-r1');
  });

  it('(b) ronde 2: Einde van dit deel', () => {
    expect(uitkomstEindeKnopLabel(2, 2)).toBe('Einde van dit deel');
    expect(isLaatsteRondeUitkomst(2, 2)).toBe(true);
    expect(uitkomstFilmKind(2, 2)).toBe('finale');
  });

  it('(c) één ronde in het deel: einde van dit deel', () => {
    expect(uitkomstEindeKnopLabel(1, 1)).toBe('Einde van dit deel');
    expect(uitkomstFilmKind(1, 1)).toBe('finale');
  });

  it('(d) hulptekst volgt het label', () => {
    expect(uitkomstEindeTaskBarSub(1, 2)).toBe(
      'Klaar met deze ronde? Druk op “Einde van ronde 1”.',
    );
    expect(uitkomstEindeTaskBarSub(2, 2)).toBe(
      'Klaar met dit deel? Druk op “Einde van dit deel”.',
    );
  });
});

describe('uitkomstInterventieKop', () => {
  it('ronde 1 van twee: eerste resultaten', () => {
    expect(uitkomstInterventieKop(1, 2)).toBe('De eerste resultaten van jullie interventies');
  });

  it('ronde 2 (einde deel): resultaten', () => {
    expect(uitkomstInterventieKop(2, 2)).toBe('De resultaten van jullie interventies');
  });
});
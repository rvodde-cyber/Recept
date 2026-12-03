import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { INTRO_TEKSTEN } from '@content/intros.nl';

const ROOT = resolve(import.meta.dirname, '../..');

const HINTS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'Wie zit er aan de familietafel, en wie niet, terwijl het hen wel raakt? En wat wordt er niet hardop gezegd, maar speelt wel mee?',
  2: 'Wat doet het met iemand als het werk uit één gebaar bestaat, duizenden keren per dag? En waar in de cijfers van de fabriek zie je dat terug, en waar niet?',
  3: 'Wie praat er aan de vergadertafel veel, en wie zwijgt? Waarom zou iemand zwijgen, en wat weten jullie daardoor niet?',
  4: 'Het dashboard laat cijfers zien. Waar komen deze cijfers vandaan, en wie heeft ze ingevoerd? En wat wordt er niet gemeten, terwijl het voor jullie wel belangrijk is?',
  5: 'In dit bedrijf wordt alles gemeten. Wat is belangrijk maar laat zich niet meten? En wat daarvan was er in de schuur nog wel, en nu niet meer?',
};

const A4_R2 =
  'Er komen steeds meer regels en formulieren. Wie heeft daar last van? En wie heeft er eigenlijk om gevraagd?';

describe('DE UITDAGING — alle delen', () => {
  it('hint per aflevering exact', () => {
    for (const ep of [1, 2, 3, 4, 5] as const) {
      expect(INTRO_TEKSTEN[ep].hint).toBe(HINTS[ep]);
    }
    expect(INTRO_TEKSTEN[4].hintRonde2).toBe(A4_R2);
  });

  it('geen Bedenk eens in zichtbare uitdagingsteksten (content + IntroPhase)', () => {
    const corpus =
      readFileSync(join(ROOT, 'content', 'intros.nl.ts'), 'utf8') +
      readFileSync(join(ROOT, 'src', 'screens', 'phases', 'IntroPhase.tsx'), 'utf8');
    expect(corpus).not.toMatch(/Bedenk eens/);
  });
});
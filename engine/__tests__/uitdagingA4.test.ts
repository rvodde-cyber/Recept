import { describe, expect, it } from 'vitest';
import { INTRO_TEKSTEN } from '@content/intros.nl';

const A4_HINT =
  'Het dashboard laat cijfers zien. Waar komen deze cijfers vandaan, en wie heeft ze ingevoerd? En wat wordt er niet gemeten, terwijl het voor jullie wel belangrijk is?';

describe('DE UITDAGING — A4', () => {
  it('hint exact (deel 4)', () => {
    expect(INTRO_TEKSTEN[4].hint).toBe(A4_HINT);
  });

  it('andere delen ongewijzigd t.o.v. vaste hints', () => {
    expect(INTRO_TEKSTEN[1].hint).toContain('familietafel');
    expect(INTRO_TEKSTEN[2].hint).toContain('lopende band');
    expect(INTRO_TEKSTEN[3].hint).toContain('zwijgt');
    expect(INTRO_TEKSTEN[5].hint).toContain('gemeten');
    expect(INTRO_TEKSTEN[2].hint).toContain('Bedenk eens');
  });
});
import { describe, expect, it } from 'vitest';
import { EPISODES } from '@data/episodes/meta';
import { episodeContent } from '@data/episodes/content';
import { usesInterventieMotor } from '@data/episodes/motor';

/**
 * UITKOMST (CONCEPT) in UitkomstPhase: alleen als !usesInterventieMotor && !usesDemoBudget.
 * Zolang een aflevering op skeleton staat, moet dat pad bereikbaar blijven of expliciet bijgewerkt worden.
 */
describe('UitkomstPhase — conceptpad vs motor', () => {
  it('interventie-afleveringen: geen skeletmotor zonder CONCEPT-uitkomstpad', () => {
    for (const ep of EPISODES) {
      const c = episodeContent(ep.id);
      if (c.motorKind === 'skeleton') {
        expect(
          usesInterventieMotor(ep.id),
          `Aflevering ${ep.id}: skeleton verwacht concept-uitkomst (usesDemoBudget false, geen interventie)`,
        ).toBe(false);
        expect(c.usesDemoBudget).toBe(false);
      } else if (usesInterventieMotor(ep.id)) {
        expect(c.motorKind).toBe('interventie');
      }
    }
  });
});
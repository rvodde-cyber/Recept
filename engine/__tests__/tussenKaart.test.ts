import { describe, expect, it } from 'vitest';
import type { ComputeResult } from '@engine/types';
import { slotLineRonde1 } from '@data/slotLines';
import { episodeContent } from '@data/episodes/content';
import { tussenKaartTeasers } from '../../src/game/tussenKaartCopy';

const A4_PRIVE_LINE = 'In ronde 2 komt er een bericht binnen in de app.';

const stubRound = {
  pilot: null as 'pilot' | 'zelf' | null,
  cards: [] as string[],
  bud: {} as Record<string, number>,
};

const minimalRes = (over: Partial<ComputeResult>): ComputeResult =>
  ({
    contra: false,
    V: 60,
    W: 40,
    syn: false,
    bud: { directie: 500_000, optivora: 500_000 },
    ...over,
  }) as ComputeResult;

describe('tussenkaart teasers', () => {
  it('A4: elke slotLineRonde1-variant plus vaste app-aankondiging', () => {
    const variants: Array<{ res: ComputeResult; r: typeof stubRound }> = [
      { res: minimalRes({ contra: true }), r: stubRound },
      { res: minimalRes({ V: 40 }), r: { ...stubRound, pilot: 'pilot' } },
      { res: minimalRes({ bud: { directie: 100_000, optivora: 500_000 } }), r: stubRound },
      { res: minimalRes({ bud: { directie: 500_000, optivora: 100_000 } }), r: stubRound },
      { res: minimalRes({ syn: true, W: 55 }), r: stubRound },
      { res: minimalRes({}), r: stubRound },
    ];
    for (const { res, r } of variants) {
      const [, dynamic] = slotLineRonde1(res, r);
      const teasers = tussenKaartTeasers(4, res, r);
      expect(teasers[0]).toBe(dynamic);
      expect(teasers).toContain(A4_PRIVE_LINE);
      expect(teasers).toHaveLength(2);
    }
  });

  it('A1, A2, A3, A5: één teaser, geen extra A4-regel', () => {
    const res = minimalRes({});
    for (const ep of [1, 2, 3, 5] as const) {
      const teasers = tussenKaartTeasers(ep, res, stubRound);
      expect(teasers).toHaveLength(1);
      expect(teasers[0]).not.toBe(A4_PRIVE_LINE);
      expect(episodeContent(ep).tussenKaart?.ronde2PriveAankondiging).toBeUndefined();
    }
  });
});
import { describe, expect, it } from 'vitest';
import type { ComputeResult } from '@engine/types';
import { slotLineRonde1 } from '@data/slotLines';
import { episodeContent } from '@data/episodes/content';
import { tussenKaartKopteksten, tussenKaartTeasers } from '../../src/game/tussenKaartCopy';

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

describe('tussenkaart kopteksten', () => {
  it('A4: plaats-kop, slotregel en aankondiging gescheiden', () => {
    const variants: Array<{ res: ComputeResult; r: typeof stubRound }> = [
      { res: minimalRes({ contra: true }), r: stubRound },
      { res: minimalRes({ V: 40 }), r: { ...stubRound, pilot: 'pilot' } },
      { res: minimalRes({ bud: { directie: 100_000, optivora: 500_000 } }), r: stubRound },
      { res: minimalRes({ bud: { directie: 500_000, optivora: 100_000 } }), r: stubRound },
      { res: minimalRes({ syn: true, W: 55 }), r: stubRound },
      { res: minimalRes({}), r: stubRound },
    ];
    for (const { res, r } of variants) {
      const [plaats, dynamic] = slotLineRonde1(res, r);
      const k = tussenKaartKopteksten(4, res, r);
      expect(k.kop).toBe(plaats);
      expect(k.dynamisch).toBe(dynamic);
      expect(k.aankondiging).toBe(A4_PRIVE_LINE);
      expect(k.aankondiging).not.toBe(k.dynamisch);
    }
  });

  it('A1, A2, A3, A5: aankondiging uit slotregel, niet in dynamisch', () => {
    const res = minimalRes({});
    for (const ep of [1, 2, 3, 5] as const) {
      const k = tussenKaartKopteksten(ep, res, stubRound);
      const [, full] = episodeContent(ep).slotLines!.ronde1(res, stubRound);
      expect(k.aankondiging).toMatch(/^In ronde 2\b/);
      expect(full).toContain(k.aankondiging!);
      expect(k.dynamisch).not.toMatch(/^In ronde 2\b/);
      expect(episodeContent(ep).tussenKaart?.ronde2PriveAankondiging).toBeUndefined();
      const teasers = tussenKaartTeasers(ep, res, stubRound);
      expect(teasers).toHaveLength(2);
      expect(teasers[1]).toBe(k.aankondiging);
    }
  });
});
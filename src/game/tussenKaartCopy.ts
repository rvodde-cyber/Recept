import { episodeContent } from '@data/episodes/content';
import type { EpisodeId } from '@data/episodes/meta';
import { slotLineRonde1 } from '@data/slotLines';
import type { ComputeResult } from '@engine/types';

type RoundUiSlice = {
  pilot: 'pilot' | 'zelf' | null;
  cards: string[];
  bud: Record<string, number>;
};

export type TussenKaartKop = {
  /** Plaats/regie-kop, bijv. SCHUUR of STATION 14 */
  kop: string | null;
  /** Slot- of uitkomstregel vóór de aankondiging */
  dynamisch: string | null;
  /** Privébericht / app-aankondiging ronde 2 */
  aankondiging: string | null;
};

/** Vaste regel onder EINDE VAN RONDE * (niet op eind-van-deel-kaarten). */
export function tussenRondeKlaarZin(episode: EpisodeId, round: 1 | 2): string {
  return `Jullie hebben ronde ${round} van deel ${episode} uitgespeeld.`;
}

function splitSlotLineEnAankondiging(line: string): { dynamisch: string; aankondiging: string | null } {
  const m = line.match(/^(.+?\.)\s+(In ronde 2\b.+)$/s);
  if (!m) return { dynamisch: line, aankondiging: null };
  return { dynamisch: m[1]!.trim(), aankondiging: m[2]!.trim() };
}

/** Kopteksten tussenkaart na ronde 1 (aankondiging niet in de grote kopregel). */
export function tussenKaartKopteksten(
  episode: EpisodeId,
  res: ComputeResult,
  r1: RoundUiSlice,
): TussenKaartKop {
  const content = episodeContent(episode);
  const tussen = content.tussenKaart;
  const expliciet = tussen?.ronde2PriveAankondiging ?? null;

  if (content.usesDemoBudget) {
    const [kop, dynamic] = slotLineRonde1(res, r1);
    return { kop, dynamisch: dynamic, aankondiging: expliciet };
  }

  if (content.slotLines) {
    const [kop, line] = content.slotLines.ronde1(res, r1);
    const split = splitSlotLineEnAankondiging(line);
    return {
      kop: kop || null,
      dynamisch: split.dynamisch || null,
      aankondiging: expliciet ?? split.aankondiging,
    };
  }

  return { kop: null, dynamisch: null, aankondiging: expliciet };
}

/** @deprecated gebruik tussenKaartKopteksten */
export function tussenKaartTeasers(
  episode: EpisodeId,
  res: ComputeResult,
  r1: RoundUiSlice,
): readonly string[] {
  const { dynamisch, aankondiging } = tussenKaartKopteksten(episode, res, r1);
  const out: string[] = [];
  if (dynamisch) out.push(dynamisch);
  if (aankondiging) out.push(aankondiging);
  return out;
}
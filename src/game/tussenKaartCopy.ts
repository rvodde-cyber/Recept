import { episodeContent } from '@data/episodes/content';
import type { EpisodeId } from '@data/episodes/meta';
import type { ComputeResult } from '@engine/types';

type RoundUiSlice = {
  pilot: 'pilot' | 'zelf' | null;
  cards: string[];
  bud: Record<string, number>;
};

/** Vaste regel onder EINDE VAN RONDE * (niet op eind-van-deel-kaarten). */
export function tussenRondeKlaarZin(episode: EpisodeId, round: 1 | 2): string {
  return `Jullie hebben ronde ${round} van deel ${episode} uitgespeeld.`;
}

/** Teksten op de tussenkaart na ronde 1 (dynamische slotlijn + eventuele vaste privé-aankondiging). */
export function tussenKaartTeasers(
  episode: EpisodeId,
  res: ComputeResult,
  r1: RoundUiSlice,
): readonly string[] {
  const content = episodeContent(episode);
  const out: string[] = [];
  if (content.slotLines) {
    const [, line] = content.slotLines.ronde1(res, r1);
    if (line) out.push(line);
  }
  const extra = content.tussenKaart?.ronde2PriveAankondiging;
  if (extra) out.push(extra);
  return out;
}
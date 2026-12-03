import { episodeContent } from '@data/episodes/content';
import type { EpisodeId } from '@data/episodes/meta';
import type { GameUiState } from './uiTypes';

export const INTRO_EIGEN_MAX = 200;

/** Pauzekaart/afsluiting met keuzemoment (stellingen of ep4-gok). */
export function introKeuzeVereist(episode: EpisodeId): boolean {
  const pauze = episodeContent(episode).pauzeKaart;
  if (episode === 4) return true;
  return Boolean(pauze?.voorspelling);
}

export function heeftIntroAntwoord(state: GameUiState): boolean {
  if (!introKeuzeVereist(state.episode)) return true;
  return Boolean(state.gok) || state.introEigenTekst.trim().length > 0;
}

export function resolveIntroKeuzeLabel(state: GameUiState): string | null {
  if (!state.gok) return null;
  if (state.episode === 4) {
    const map: Record<string, string> = {
      marco: 'Marco',
      sanne: 'Sanne',
      lies: 'Lies',
      zus: 'Jullie, als zus van Harrie',
    };
    return map[state.gok] ?? state.gok;
  }
  const opties = episodeContent(state.episode).pauzeKaart?.voorspelling?.opties;
  return opties?.find((o) => o.id === state.gok)?.label ?? state.gok;
}

export function introVraagTekst(episode: EpisodeId): string | null {
  if (episode === 4) return 'Wie krijgt de beslissende stem over het bedrijf?';
  return episodeContent(episode).pauzeKaart?.voorspelling?.vraag ?? null;
}
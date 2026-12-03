import { describe, expect, it } from 'vitest';
import { freshEpisode } from '../../src/game/budgetUi';
import { gameReducer } from '../../src/game/gameReducer';
import { buildTeamExport } from '../../src/game/teamExport';
import { heeftIntroAntwoord } from '../../src/game/introAntwoord';
import { eindeAfleveringNaPauzekaart } from '../../src/game/hulpvraagFlow';
import { saveHulpvraagTonen } from '../../src/lib/onderwijsSettings';
import { saveNabesprekingActief } from '../../src/lib/nabesprekingSettings';
import type { GameUiState } from '../../src/game/uiTypes';

describe('INTRO-scherm (voorspel-fase)', () => {
  it('Verder logica: geen antwoord → kan niet verder', () => {
    const state = { ...freshEpisode(1), phase: 'voorspel' as const, gok: null, introEigenTekst: '' };
    expect(heeftIntroAntwoord(state)).toBe(false);
  });

  it('keuze of eigen tekst → teamAntwoorden in export', () => {
    let state: GameUiState = { ...freshEpisode(1), phase: 'voorspel' };
    expect(heeftIntroAntwoord(state)).toBe(false);
    state = gameReducer(state, { type: 'SET_GOK', id: 'a' });
    expect(heeftIntroAntwoord(state)).toBe(true);
    let exp = buildTeamExport(state);
    expect(exp.teamAntwoorden?.intro?.keuzeId).toBe('a');
    expect(exp.teamAntwoorden?.intro?.keuzeLabel).toContain('Iedereen kent');

    state = freshEpisode(2);
    state = { ...state, phase: 'voorspel', gok: null, introEigenTekst: '' } as GameUiState;
    state = gameReducer(state, { type: 'SET_INTRO_EIGEN_TEKST', value: 'Kleiner team, meer regels.' });
    expect(heeftIntroAntwoord(state)).toBe(true);
    exp = buildTeamExport(state);
    expect(exp.teamAntwoorden?.intro?.eigenTekst).toContain('Kleiner team');
  });

  it('A5 zonder intro-keuze: verder altijd toegestaan', () => {
    const state = { ...freshEpisode(5), phase: 'voorspel' as const, gok: null, introEigenTekst: '' };
    expect(heeftIntroAntwoord(state)).toBe(true);
  });
});

describe('nabespreking-flow', () => {
  it('zonder vlag en zonder hulpvraag: EXIT_TO_HOME', () => {
    saveHulpvraagTonen(false);
    saveNabesprekingActief(false);
    let type: string | null = null;
    eindeAfleveringNaPauzekaart((a) => {
      type = a.type;
    }, 2);
    expect(type).toBe('EXIT_TO_HOME');
  });

  it('met nabespreking aan en zonder hulpvraag: nabespreking', () => {
    saveHulpvraagTonen(false);
    saveNabesprekingActief(true);
    let phase: string | null = null;
    eindeAfleveringNaPauzekaart((a) => {
      if (a.type === 'SET_PHASE') phase = a.phase;
    }, 3);
    expect(phase).toBe('nabespreking');
  });

  it('A5 zonder nabespreking: naar rodedraad', () => {
    saveHulpvraagTonen(false);
    saveNabesprekingActief(false);
    let phase: string | null = null;
    eindeAfleveringNaPauzekaart((a) => {
      if (a.type === 'SET_PHASE') phase = a.phase;
    }, 5);
    expect(phase).toBe('rodedraad');
  });

  it('A5 met nabespreking aan: nog steeds rodedraad (geen per-deel-nabespreking)', () => {
    saveHulpvraagTonen(false);
    saveNabesprekingActief(true);
    let phase: string | null = null;
    eindeAfleveringNaPauzekaart((a) => {
      if (a.type === 'SET_PHASE') phase = a.phase;
    }, 5);
    expect(phase).toBe('rodedraad');
  });
});
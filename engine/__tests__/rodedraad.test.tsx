/** @vitest-environment jsdom */
import { describe, expect, it, afterEach } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { freshEpisode } from '../../src/game/budgetUi';
import { gameReducer } from '../../src/game/gameReducer';
import { buildTeamExport } from '../../src/game/teamExport';
import { eindeAfleveringNaPauzekaart, eindeNaHulpvraag } from '../../src/game/hulpvraagFlow';
import { saveHulpvraagTonen } from '../../src/lib/onderwijsSettings';
import { saveNabesprekingActief } from '../../src/lib/nabesprekingSettings';
import { bewaarTerugblikDeel } from '../../src/game/terugblik/opslag';
import { computeTerugblikDeel } from '../../src/game/terugblik/regels';
import { RodeDraadPhase } from '../../src/screens/phases/RodeDraadPhase';
import { UiModalsProvider } from '../../src/context/UiModalsContext';
import { RODE_DRAAD_MAX, RODE_DRAAD_VRAGEN } from '../../src/game/rodeDraadAntwoord';

const HISTORY_KEY = 'recept-terugblik-geschiedenis';

function mockDeel(episode: 1 | 2 | 3 | 4 | 5) {
  const s = freshEpisode(episode);
  s.rounds[1].argument = `Keuze in deel ${episode}`;
  const result = computeTerugblikDeel(s);
  bewaarTerugblikDeel(result, [`Deel ${episode}: voorbeeldkeuze`]);
}

describe('rodedraad — flow', () => {
  afterEach(() => {
    try {
      localStorage.removeItem('recept-nabespreking-actief');
      localStorage.removeItem('recept-onderwijs-hulpvraag');
    } catch {
      /* ignore */
    }
  });

  it.each([1, 2, 3, 4] as const)('A%i eindigt niet op rodedraad', (ep) => {
    saveHulpvraagTonen(false);
    saveNabesprekingActief(false);
    let phase: string | null = null;
    eindeAfleveringNaPauzekaart((a) => {
      if (a.type === 'SET_PHASE') phase = a.phase;
      if (a.type === 'EXIT_TO_HOME') phase = 'EXIT_TO_HOME';
    }, ep);
    expect(phase).not.toBe('rodedraad');
  });

  it('A5 via hulpvraag: rodedraad', () => {
    saveHulpvraagTonen(false);
    let phase: string | null = null;
    eindeNaHulpvraag((a) => {
      if (a.type === 'SET_PHASE') phase = a.phase;
    }, 5);
    expect(phase).toBe('rodedraad');
  });
});

describe('rodedraad — scherm en opslag', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    localStorage.removeItem(HISTORY_KEY);
  });

  it('toont alleen gespeelde delen uit geschiedenis', () => {
    mockDeel(1);
    mockDeel(3);
    mockDeel(5);
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const state = { ...freshEpisode(5), phase: 'rodedraad' as const, playerName: 'Team' };
    act(() => {
      root.render(
        <UiModalsProvider onExitMenu={() => {}}>
          <RodeDraadPhase state={state} dispatch={() => {}} />
        </UiModalsProvider>,
      );
    });
    expect(container.textContent).toContain('Deel 1:');
    expect(container.textContent).toContain('Deel 3:');
    expect(container.textContent).toContain('Deel 5:');
    expect(container.textContent).not.toMatch(/Deel 2:/);
    expect(container.textContent).not.toMatch(/Deel 4:/);
    act(() => root.unmount());
  });

  it('Afronden-knop actief bij lege velden', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const state = { ...freshEpisode(5), phase: 'rodedraad' as const };
    act(() => {
      root.render(
        <UiModalsProvider onExitMenu={() => {}}>
          <RodeDraadPhase state={state} dispatch={() => {}} />
        </UiModalsProvider>,
      );
    });
    const btn = container.querySelector('button.btn.gold.big') as HTMLButtonElement;
    expect(btn.textContent).toBe('Afronden');
    expect(btn.disabled).toBe(false);
    act(() => root.unmount());
  });

  it('antwoorden in state en export', () => {
    let s: import('../../src/game/uiTypes').GameUiState = { ...freshEpisode(5), phase: 'rodedraad' };
    s = gameReducer(s, { type: 'SET_RODE_DRAAD_ANTWOORD', index: 0, value: 'Een lijn' });
    s = gameReducer(s, {
      type: 'SET_RODE_DRAAD_ANTWOORD',
      index: 1,
      value: 'x'.repeat(RODE_DRAAD_MAX + 50),
    });
    expect(s.rodeDraadAntwoorden[0]).toBe('Een lijn');
    expect(s.rodeDraadAntwoorden[1]?.length).toBe(RODE_DRAAD_MAX);
    const exp = buildTeamExport(s);
    expect(exp.teamAntwoorden?.rodedraad?.vragen).toEqual([...RODE_DRAAD_VRAGEN]);
    expect(exp.teamAntwoorden?.rodedraad?.antwoorden[0]).toBe('Een lijn');
  });

  it('labels bij elk veld', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    act(() => {
      root.render(
        <UiModalsProvider onExitMenu={() => {}}>
          <RodeDraadPhase state={{ ...freshEpisode(5), phase: 'rodedraad' }} dispatch={() => {}} />
        </UiModalsProvider>,
      );
    });
    const labels = container.querySelectorAll('label.lab');
    expect(labels.length).toBe(3);
    const areas = container.querySelectorAll('textarea');
    expect(areas.length).toBe(3);
    areas.forEach((ta, i) => {
      expect(ta.id).toBe(`rodedraad-antwoord-${i}`);
      expect(labels[i]?.getAttribute('for')).toBe(ta.id);
    });
    act(() => root.unmount());
  });
});
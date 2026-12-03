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
import { buildKeuzeRegels } from '../../src/game/terugblik/keuzeWoorden';
import { computeTerugblikDeel } from '../../src/game/terugblik/regels';
import { patroonTekst, PATROON_TEKSTEN } from '../../src/game/terugblik/teksten';
import { RodeDraadPhase } from '../../src/screens/phases/RodeDraadPhase';
import { RODE_DRAAD_KAARTEN } from '../../scripts/rodeDraadSeedData';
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

  it('toont kaartnamen en geen placeholder-teksten', () => {
    for (const episode of [1, 2, 3, 4, 5] as const) {
      const pick = RODE_DRAAD_KAARTEN[episode];
      const s = freshEpisode(episode);
      s.rounds[1].cards = [...pick.r1];
      s.rounds[2].cards = [...pick.r2];
      bewaarTerugblikDeel(computeTerugblikDeel(s), buildKeuzeRegels(s));
    }
    window.history.replaceState({}, '', '/?docent=1');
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
    expect(container.textContent).toContain('Pauzeruimte en koffiecorner opknappen');
    expect(container.textContent).toContain('TEMPO-productienorm begrenzen');
    expect(container.textContent).not.toMatch(/interventies in gewone taal/);
    expect(container.textContent).not.toMatch(/Geen keuzes bewaard/);
    act(() => root.unmount());
  });

  it('patroonobservaties kunnen per deel verschillen', () => {
    const obs = new Set<string>();
    for (const episode of [1, 2, 3, 4, 5] as const) {
      const pick = RODE_DRAAD_KAARTEN[episode];
      const s = freshEpisode(episode);
      s.rounds[1].cards = [...pick.r1];
      s.rounds[2].cards = [...pick.r2];
      const r = computeTerugblikDeel(s);
      obs.add(patroonTekst(r.kant, r.tellingen).observatie);
    }
    expect(obs.size).toBeGreaterThanOrEqual(3);
    expect(obs).toContain(PATROON_TEKSTEN.mens.observatie);
    expect(obs).toContain(PATROON_TEKSTEN.resultaat.observatie);
  });

  it('spelersmodus: geen export en geen docentblok', () => {
    const pick = RODE_DRAAD_KAARTEN[1];
    const s = freshEpisode(1);
    s.rounds[1].cards = [...pick.r1];
    s.rounds[2].cards = [...pick.r2];
    bewaarTerugblikDeel(computeTerugblikDeel(s), buildKeuzeRegels(s));
    window.history.replaceState({}, '', '/');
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
    expect(container.textContent).not.toMatch(/Exporteer keuzeketen/);
    expect(container.querySelector('.docent-only')).toBeNull();
    act(() => root.unmount());
  });
});
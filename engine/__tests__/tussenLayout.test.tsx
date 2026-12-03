/** @vitest-environment jsdom */
import { describe, expect, it, afterEach } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import type { ComputeResult } from '@engine/types';
import { freshEpisode } from '../../src/game/budgetUi';
import { TussenPhase } from '../../src/screens/phases/TussenPhase';
import { UiModalsProvider } from '../../src/context/UiModalsContext';

function renderTussen(episode: 1 | 4) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  const res = {
    contra: false,
    V: 55,
    W: 42,
    syn: false,
    verz: 20,
    P0: 58,
    B: 50,
    winst: 0,
    bud: episode === 4 ? { directie: 500_000, optivora: 500_000 } : {},
  } as ComputeResult;
  const state = {
    ...freshEpisode(episode),
    phase: 'tussen' as const,
    round: 1 as const,
    results: { 1: res },
    rounds: {
      ...freshEpisode(episode).rounds,
      1: {
        ...freshEpisode(episode).rounds[1],
        cards: episode === 4 ? ['A', 'D'] : ['a1-1-1', 'a1-1-2'],
        trailerDone: true,
      },
    },
  };
  act(() => {
    root.render(
      <UiModalsProvider onExitMenu={() => {}}>
        <TussenPhase state={state} dispatch={() => {}} />
      </UiModalsProvider>,
    );
  });
  return { container, root };
}

describe('tussenkaart layout', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('tafelvraag-blok één kolom (invul-blok-inhoud volle breedte)', () => {
    const { container, root } = renderTussen(4);
    const blok = container.querySelector('.tussen-tafelvraag.invul-blok');
    expect(blok).toBeTruthy();
    expect(blok?.querySelector('.invul-blok-inhoud')).toBeTruthy();
    expect(blok?.querySelector('.invul-veld')).toBeTruthy();
    expect(blok?.textContent).toContain('Jullie antwoord (mag leeg blijven)');
    act(() => root.unmount());
  });

  it('A4: aankondiging in apart element, niet in plaats-kop', () => {
    const { container, root } = renderTussen(4);
    const aank = container.querySelector('.tussen-aankondiging');
    expect(aank?.textContent).toContain('In ronde 2 komt er een bericht binnen in de app.');
    const plaats = container.querySelector('.tussen-plaats-kop');
    expect(plaats?.textContent).not.toContain('In ronde 2 komt er een bericht');
    act(() => root.unmount());
  });
});
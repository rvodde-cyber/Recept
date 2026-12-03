import { describe, expect, it, afterEach } from 'vitest';
import { createRoot, type Root } from 'react-dom/client';
import { act, type ReactNode } from 'react';
import type { ComputeResult } from '@engine/types';
import { freshEpisode } from '../../game/budgetUi';
import { UitkomstPhase } from './UitkomstPhase';

function renderUi(node: ReactNode) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root: Root = createRoot(container);
  act(() => {
    root.render(node);
  });
  return { container, root };
}

function stubResult(): ComputeResult {
  return {
    P0: 55,
    P1: 54,
    B: 70,
    verz: 3,
    verl: 4,
    W: 50,
    V: 50,
    rep: 50,
    winst: 50,
    eurRes: 0,
    eurNext: 0,
    hr: { totaal: 0, direct: 0, indirect: 0 },
    bud: {},
    g: 1,
    sel: [{ id: 'x', t: 'T', d: 'd', fit: true }],
    syn: false,
    contra: false,
  } as unknown as ComputeResult;
}

describe('UitkomstPhase — einde-knop', () => {
  let root: Root | null = null;
  afterEach(() => {
    if (root) {
      act(() => root!.unmount());
      root = null;
    }
    document.body.innerHTML = '';
  });

  it.each([1, 2, 3, 5] as const)('interventie A%s ronde 1: kop eerste resultaten', (ep) => {
    const state = freshEpisode(ep);
    state.phase = 'uitkomst';
    state.round = 1;
    state.results[1] = stubResult();
    const r = renderUi(<UitkomstPhase state={state} dispatch={() => {}} />);
    root = r.root;
    expect(r.container.textContent).toContain('De eerste resultaten van jullie interventies');
    expect(r.container.textContent).not.toContain('WAT ER GEBEURDE');
  });

  it.each([1, 2, 3, 5] as const)('interventie A%s ronde 2: kop resultaten deel', (ep) => {
    const state = freshEpisode(ep);
    state.phase = 'uitkomst';
    state.round = 2;
    state.results[2] = stubResult();
    const r = renderUi(<UitkomstPhase state={state} dispatch={() => {}} />);
    root = r.root;
    expect(r.container.textContent).toContain('De resultaten van jullie interventies');
    expect(r.container.textContent).not.toContain('WAT ER GEBEURDE');
  });

  it('interventie ronde 1 toont Einde van ronde 1', () => {
    const state = freshEpisode(1);
    state.phase = 'uitkomst';
    state.round = 1;
    state.results[1] = stubResult();
    const r = renderUi(<UitkomstPhase state={state} dispatch={() => {}} />);
    root = r.root;
    expect(r.container.textContent).toContain('Einde van ronde 1');
    expect(r.container.textContent).toContain('Klaar met deze ronde?');
  });

  it('interventie ronde 2 toont Einde van dit deel', () => {
    const state = freshEpisode(1);
    state.phase = 'uitkomst';
    state.round = 2;
    state.results[2] = stubResult();
    const r = renderUi(<UitkomstPhase state={state} dispatch={() => {}} />);
    root = r.root;
    const btn = r.container.querySelector('.btn.gold.big');
    expect(btn?.textContent).toBe('Einde van dit deel');
  });
});
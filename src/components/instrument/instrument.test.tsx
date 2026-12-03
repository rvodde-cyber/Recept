import { describe, expect, it, afterEach } from 'vitest';
import { createRoot, type Root } from 'react-dom/client';
import { act, type ReactNode } from 'react';
import { liesOpmerkingBetrokkenheid } from '@data/instrument/kasboek';
import { freshEpisode } from '../../game/budgetUi';
import type { ComputeResult } from '@engine/types';
import { berekenVerschil, vergelijkLabel } from './verschil';
import { buildInstrumentMeting } from './buildMeting';
import { TijdperkInstrument } from './TijdperkInstrument';
import { UitkomstPhase } from '../../screens/phases/UitkomstPhase';
import { DashboardColumn } from '../DashboardColumn';

function renderUi(node: ReactNode) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root: Root = createRoot(container);
  act(() => {
    root.render(node);
  });
  return { container, root };
}

function stubResult(overrides: Partial<ComputeResult> = {}): ComputeResult {
  return {
    P0: 62,
    P1: 60,
    B: 58,
    verz: 2.8,
    verl: 3.2,
    W: 50,
    V: 50,
    rep: 50,
    winst: 50,
    eurRes: 0,
    eurNext: 0,
    hr: { totaal: 0, direct: 0, indirect: 0 },
    bud: {},
    g: 1,
    sel: [{ id: 'x', t: 'Test', d: 'u', fit: true }],
    syn: false,
    contra: false,
    ...overrides,
  } as ComputeResult;
}

describe('instrument — weergave', () => {
  let root: Root | null = null;
  afterEach(() => {
    if (root) {
      act(() => root!.unmount());
      root = null;
    }
    document.body.innerHTML = '';
  });

  it('(a) StandaardInstrument: vier tegels met label, waarde en komma bij verzuim', () => {
    const state = freshEpisode(3);
    state.phase = 'onderzoek';
    const r = renderUi(<TijdperkInstrument state={state} stand="live" />);
    root = r.root;
    expect(r.container.textContent).toContain('Productiviteit');
    expect(r.container.textContent).toContain('Verzuim');
    expect(r.container.textContent).toMatch(/3,0%/);
    expect(r.container.textContent).toContain('€ 8');
    expect(r.container.querySelectorAll('.instrument-tegel').length).toBe(4);
  });

  it('(b) verzuim-daling is gunstig in tekst', () => {
    const info = berekenVerschil('verzuim', 2.5, 3.2, vergelijkLabel('vorige-ronde'));
    expect(info.gunstig).toBe(true);
    expect(info.zichtbaar).toContain('▼');
  });

  it('(c) kleine verschillen gelijk', () => {
    const info = berekenVerschil('productiviteit', 50.4, 50, vergelijkLabel('start'));
    expect(info.richting).toBe('gelijk');
  });

  it('(d2) A1 kasboek: In kas als f 800.000,–', () => {
    const state = freshEpisode(1);
    state.phase = 'onderzoek';
    const r = renderUi(<TijdperkInstrument state={state} stand="live" />);
    root = r.root;
    expect(r.container.textContent).toContain('f 800.000,–');
  });

  it('(d) zonder resultaat start van dit deel', () => {
    const state = freshEpisode(1);
    const meting = buildInstrumentMeting(state);
    expect(meting.heeftResultaat).toBe(false);
    const r = renderUi(<TijdperkInstrument state={state} stand="live" />);
    root = r.root;
    expect(r.container.textContent).toContain('start van dit deel');
  });

  it('(d3) compact strip: vier kolommen, geen zichtbare “start van dit deel”, aria met toegankelijk', () => {
    const state = freshEpisode(1);
    state.phase = 'onderzoek';
    const wrap = document.createElement('div');
    wrap.className = 'instrument-mobile-slot';
    document.body.appendChild(wrap);
    const rootLocal = createRoot(wrap);
    act(() => {
      rootLocal.render(<TijdperkInstrument state={state} stand="live" compact />);
    });
    root = rootLocal;
    const strip = wrap.querySelector('.instrument-diff__strip');
    expect(strip?.textContent).toContain('start');
    expect(strip?.textContent).not.toContain('start van dit deel');
    expect(wrap.querySelectorAll('.instrument-compact-rij > li').length).toBe(4);
    const group = wrap.querySelector('[role="group"][aria-label*="startwaarde"]');
    expect(group).not.toBeNull();
    rootLocal.unmount();
    wrap.remove();
  });

  it('(e) kasboek-opmerking banden 40, 60, 80', () => {
    expect(liesOpmerkingBetrokkenheid(39)).toContain('stil');
    expect(liesOpmerkingBetrokkenheid(40)).toContain('niet zoals');
    expect(liesOpmerkingBetrokkenheid(60)).toContain('gelachen');
    expect(liesOpmerkingBetrokkenheid(80)).toContain('Keileuk');
  });

  it('(f) stand ronde: oude waarde doorgekrast', () => {
    const state = freshEpisode(1);
    state.phase = 'uitkomst';
    state.results[1] = stubResult({ P0: 55, B: 72, verz: 3, verl: 4 });
    const r = renderUi(<TijdperkInstrument state={state} stand="ronde" />);
    root = r.root;
    expect(r.container.querySelector('.kasboek-oud')).not.toBeNull();
    expect(r.container.querySelector('.kasboek-nieuw')).not.toBeNull();
  });

  it('(g) UitkomstPhase toont geen METERS-zin meer', () => {
    const state = freshEpisode(2);
    state.phase = 'uitkomst';
    state.results[1] = stubResult();
    const r = renderUi(<UitkomstPhase state={state} dispatch={() => {}} />);
    root = r.root;
    expect(r.container.textContent).not.toMatch(/METERS/);
    expect(r.container.querySelector('.instrument')).not.toBeNull();
  });

  it('(h) toegankelijke groepsnamen op tegels', () => {
    const state = freshEpisode(3);
    const r = renderUi(<TijdperkInstrument state={state} stand="live" />);
    root = r.root;
    const groups = r.container.querySelectorAll('[role="group"][aria-label]');
    expect(groups.length).toBeGreaterThanOrEqual(4);
  });

  it('(i) A4 DashboardColumn behoudt ringen', () => {
    const state = freshEpisode(4);
    state.phase = 'onderzoek';
    const r = renderUi(<DashboardColumn state={state} />);
    root = r.root;
    expect(r.container.querySelector('.g svg')).not.toBeNull();
    expect(r.container.querySelector('.interventie-kasboek')).toBeNull();
  });
});
import { describe, expect, it } from 'vitest';
import React from 'react';
import { INTRO_TEKSTEN } from '@content/intros.nl';
import { SCENE_BRIEFING_FOLLOW } from '../../src/game/coldOpenCopy';
import { MAX_ONDERZOEKEN_PER_RONDE } from '../../src/game/onderzoekLimiet';
import { ALL_INTERVENTIES } from '@data/interventies/all';
import { UITKOMST_KOPPEN, uitkomstKopVoor } from '@data/interventies/uitkomstKoppen';
import { UITLEG_BODY } from '@content/uitleg';
import { freshEpisode } from '../../src/game/budgetUi';
import { interventieKeuzeLabel } from '../../src/lib/interventieKeuzeLabel';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { OnderzoekPhase } from '../../src/screens/phases/OnderzoekPhase';
import { BesluitPhase } from '../../src/screens/phases/BesluitPhase';
import { UiModalsProvider } from '../../src/context/UiModalsContext';

function renderPhase(node: React.ReactNode) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(<UiModalsProvider onExitMenu={() => {}}>{node}</UiModalsProvider>);
  });
  return { container, root };
}

describe('Bundel Richard dec 2026', () => {
  it('(1) intro deel 3: vraag in de lucht', () => {
    const intro = INTRO_TEKSTEN[3].uitdagingen;
    expect(intro).toContain('vraag in de lucht die niemand hardop stelt');
    expect(intro).not.toContain('boven de tafel');
  });

  it('(2) briefing follow met max onderzoeken', () => {
    expect(SCENE_BRIEFING_FOLLOW).toContain(`maximaal ${MAX_ONDERZOEKEN_PER_RONDE}`);
    expect(SCENE_BRIEFING_FOLLOW).toContain('twee interventies');
    expect(MAX_ONDERZOEKEN_PER_RONDE).toBe(3);
  });

  it('(3) geen VRAAG-balk interventie Onderzoek/Besluit', () => {
    for (const ep of [1, 2, 3, 5] as const) {
      let state = freshEpisode(ep);
      state = { ...state, phase: 'onderzoek', playerName: 'Kim' };
      const o = renderPhase(<OnderzoekPhase state={state} dispatch={() => {}} />);
      expect(o.container.querySelector('.q')).toBeNull();
      expect(o.container.querySelector('.task')).not.toBeNull();
      o.root.unmount();
      document.body.innerHTML = '';

      state = { ...state, phase: 'besluit' as const };
      const b = renderPhase(<BesluitPhase state={state} dispatch={() => {}} />);
      expect(b.container.querySelector('.q .tag')).toBeNull();
      b.root.unmount();
      document.body.innerHTML = '';
    }
  });

  it('(3b) A4 behoudt VRAAG in onderzoek', () => {
    const state = { ...freshEpisode(4), phase: 'onderzoek' as const };
    const { container, root } = renderPhase(<OnderzoekPhase state={state} dispatch={() => {}} />);
    expect(container.textContent).toContain('VRAAG');
    root.unmount();
  });

  it('(4) kaartletters Keuze A–D / E–H', () => {
    expect(interventieKeuzeLabel(1, 0)).toBe('Keuze A');
    expect(interventieKeuzeLabel(1, 3)).toBe('Keuze D');
    expect(interventieKeuzeLabel(2, 0)).toBe('Keuze E');
    expect(interventieKeuzeLabel(2, 3)).toBe('Keuze H');
    const state = { ...freshEpisode(1), phase: 'besluit' as const };
    const { container, root } = renderPhase(<BesluitPhase state={state} dispatch={() => {}} />);
    expect(container.textContent).toContain('Keuze A');
    expect(container.textContent).not.toMatch(/\ba1-1-1\b/);
    expect(container.querySelector('[data-interventie-id]')).not.toBeNull();
    root.unmount();
  });

  it('(5) alle 32 interventies hebben uitkomstKop', () => {
    expect(ALL_INTERVENTIES).toHaveLength(32);
    for (const i of ALL_INTERVENTIES) {
      expect(UITKOMST_KOPPEN[i.id], i.id).toBeTruthy();
      expect(uitkomstKopVoor(i.id)).toBe(UITKOMST_KOPPEN[i.id]);
    }
  });

  it('(5b) uitkomstkop en -tekst zijn niet identieke zinnen', () => {
    for (const i of ALL_INTERVENTIES) {
      const kop = UITKOMST_KOPPEN[i.id] ?? '';
      expect(i.uitkomsttekst.trim()).not.toBe(kop.trim());
    }
  });

  it('(6) uitleg terugblik volgorde', () => {
    const tekst = (UITLEG_BODY.stappen.paragraphs ?? []).join(' ');
    expect(tekst).toContain('tenzij de docent die uitzet');
    expect(tekst).toContain('terugblik');
    expect(tekst).toContain('pauzekaart');
    const idxTerug = tekst.indexOf('terugblik');
    const idxPauze = tekst.indexOf('pauzekaart');
    expect(idxTerug).toBeLessThan(idxPauze);
  });
});
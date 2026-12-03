/** @vitest-environment jsdom */
import { describe, expect, it } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { ALL_INTERVENTIES } from '@data/interventies/all';
import { KOSTEN_TOELICHTING_MAX_LEN } from '@data/interventies/types';
import { freshEpisode } from '../../src/game/budgetUi';
import { BesluitPhase } from '../../src/screens/phases/BesluitPhase';
import { UiModalsProvider } from '../../src/context/UiModalsContext';

const MET_TOELICHTING = [
  'a1-1-1',
  'a1-2-1',
  'a1-2-4',
  'a2-1-2',
  'a2-2-1',
  'a2-2-4',
] as const;

function renderBesluit(episode: 1 | 2 | 3 | 5) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  const state = { ...freshEpisode(episode), phase: 'besluit' as const };
  act(() => {
    root.render(
      <UiModalsProvider onExitMenu={() => {}}>
        <BesluitPhase state={state} dispatch={() => {}} />
      </UiModalsProvider>,
    );
  });
  return { container, root };
}

describe('kostenToelichting op besluitkaarten', () => {
  it('alle ingevulde toelichtingen ≤ 90 tekens', () => {
    for (const i of ALL_INTERVENTIES) {
      if (i.kostenToelichting) {
        expect(i.kostenToelichting.length, i.id).toBeLessThanOrEqual(KOSTEN_TOELICHTING_MAX_LEN);
      }
    }
  });

  it('zes kaarten tonen voorvoegsel Kosten:', () => {
    for (const id of MET_TOELICHTING) {
      const meta = ALL_INTERVENTIES.find((i) => i.id === id)!;
      const episode = meta.episode as 1 | 2;
      const container = document.createElement('div');
      document.body.appendChild(container);
      const root = createRoot(container);
      const state = {
        ...freshEpisode(episode),
        phase: 'besluit' as const,
        round: meta.ronde,
      };
      act(() => {
        root.render(
          <UiModalsProvider onExitMenu={() => {}}>
            <BesluitPhase state={state} dispatch={() => {}} />
          </UiModalsProvider>,
        );
      });
      const tekst = meta.kostenToelichting!;
      expect(container.textContent).toContain(`Kosten: ${tekst}`);
      root.unmount();
      document.body.innerHTML = '';
    }
  });

  it('kaart zonder toelichting: geen Kosten:-regel op die kaart', () => {
    const { container, root } = renderBesluit(1);
    const zonder = container.querySelector('[data-interventie-id="a1-1-2"]');
    expect(zonder?.textContent).not.toMatch(/Kosten:/);
    const met = container.querySelector('[data-interventie-id="a1-1-1"]');
    expect(met?.textContent).toMatch(/Kosten:/);
    root.unmount();
  });

  it('A4 demo-onderdelen niet in interventielijst', () => {
    expect(ALL_INTERVENTIES.some((i) => i.episode === 4)).toBe(false);
  });
});
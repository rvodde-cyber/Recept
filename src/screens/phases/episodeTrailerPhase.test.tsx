import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { EpisodeTrailerPhase } from './EpisodeTrailerPhase';
import { freshEpisode } from '../../game/budgetUi';
import { gameReducer } from '../../game/gameReducer';

const EERSTE_TIMEOUT = 5000;

function renderTrailer(episode = 1 as const) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  const state = { ...freshEpisode(episode), phase: 'trailer' as const, playerName: 'Kim' };
  const actions: { type: string; markSeen?: boolean }[] = [];
  const dispatch = (a: { type: string; markSeen?: boolean }) => {
    actions.push(a);
    if (a.type === 'SKIP_EPISODE_TRAILER') {
      gameReducer(state, a as never);
    }
  };
  act(() => {
    root.render(<EpisodeTrailerPhase state={state} dispatch={dispatch as never} />);
  });
  return { container, root, actions };
}

describe('EpisodeTrailerPhase — laden', () => {
  const loaded = new Set<string>();
  const delayMs = new Map<string, number>();
  let origImage: typeof Image;
  const requested: string[] = [];

  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );
    vi.useFakeTimers();
    loaded.clear();
    delayMs.clear();
    requested.length = 0;
    loaded.add('I1');
    loaded.add('T1');
    loaded.add('W1');
    class MockImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(v: string) {
        requested.push(v);
        const m = v.match(/beelden\/([^./]+)\.(\w+)/);
        const code = m?.[1] ?? '';
        const ext = m?.[2] ?? '';
        if (!loaded.has(code)) {
          queueMicrotask(() => this.onerror?.());
          return;
        }
        const wait = delayMs.get(code) ?? 0;
        const fire = () => queueMicrotask(() => this.onload?.());
        if (wait > 0) setTimeout(fire, wait);
        else fire();
        void ext;
      }
    }
    origImage = globalThis.Image;
    globalThis.Image = MockImage as unknown as typeof Image;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    globalThis.Image = origImage;
    document.body.innerHTML = '';
  });

  it('(a) laadstand: Overslaan en titelkaart zichtbaar', () => {
    delayMs.set('I1', 200);
    const { container, root } = renderTrailer();
    expect(container.querySelector('.episode-trailer__skip')?.textContent).toBe('Overslaan');
    expect(container.querySelector('.episode-trailer__title-mark')?.textContent).toBe('RECEPT');
    expect(container.querySelector('.episode-trailer__title-deel')?.textContent).toContain('Deel 1');
    expect(container.querySelector('.episode-trailer__title-jaar')?.textContent).toBe('1984');
    expect(container.querySelector('.episode-trailer__tekst')).toBeNull();
    act(() => root.unmount());
  });

  it('(b) start na eerste beeld zonder op latere beelden te wachten', async () => {
    delayMs.set('I1', 50);
    delayMs.set('T1', 8000);
    const { container, root } = renderTrailer();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60);
    });
    expect(container.querySelector('.episode-trailer__media img')).not.toBeNull();
    act(() => root.unmount());
  });

  it('(c) jpg-first voor I1, geen webp-request als eerste', () => {
    delayMs.set('I1', 10);
    renderTrailer();
    act(() => {
      vi.advanceTimersByTime(20);
    });
    const i1webp = requested.filter((u) => u.includes('I1.webp'));
    expect(i1webp.length).toBe(0);
    expect(requested.some((u) => u.includes('I1.jpg'))).toBe(true);
  });

  it('(d) twee ontbrekende eerste beelden: skip zonder trailerGezien', async () => {
    loaded.delete('I1');
    loaded.delete('T1');
    const { actions, root } = renderTrailer();
    await act(async () => {
      await vi.runAllTimersAsync();
    });
    const skip = actions.find((a) => a.type === 'SKIP_EPISODE_TRAILER');
    expect(skip?.markSeen).toBe(false);
    act(() => root.unmount());
  });

  it('(e) time-out eerste beeld → titelkaart, markSeen false', async () => {
    delayMs.set('I1', EERSTE_TIMEOUT + 500);
    const { actions, container, root } = renderTrailer();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(EERSTE_TIMEOUT + 100);
    });
    expect(container.querySelector('.episode-trailer__title')).not.toBeNull();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    const skip = actions.filter((a) => a.type === 'SKIP_EPISODE_TRAILER').pop();
    expect(skip?.markSeen).toBe(false);
    act(() => root.unmount());
  });
});
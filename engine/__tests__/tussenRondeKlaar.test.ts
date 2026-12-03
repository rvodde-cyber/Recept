import { describe, expect, it } from 'vitest';
import { tussenRondeKlaarZin } from '../../src/game/tussenKaartCopy';

describe('tussenkaart ronde klaar', () => {
  it.each([1, 2, 3, 4, 5] as const)('A%i tussenkaart ronde 1', (ep) => {
    expect(tussenRondeKlaarZin(ep, 1)).toBe(`Jullie hebben ronde 1 van deel ${ep} uitgespeeld.`);
  });
});
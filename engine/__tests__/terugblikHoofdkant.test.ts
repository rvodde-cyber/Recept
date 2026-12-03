import { describe, expect, it } from 'vitest';
import { ALL_INTERVENTIES } from '@data/interventies/all';
import { INTERVENTIE_HOOFDKANT } from '@data/terugblik/hoofdkant';
import { freshEpisode } from '../../src/game/budgetUi';
import { kantenVoorKaart } from '../../src/game/terugblik/interventieKant';
import {
  bepaalKant,
  computeTerugblikDeel,
  tellingenVoorKeuzes,
} from '../../src/game/terugblik/regels';
import { evenwichtObservatie } from '../../src/game/terugblik/teksten';

describe('terugblik hoofdkant (bundel 5d)', () => {
  it('alle 32 interventies hebben een hoofdkant', () => {
    expect(ALL_INTERVENTIES).toHaveLength(32);
    for (const i of ALL_INTERVENTIES) {
      expect(INTERVENTIE_HOOFDKANT[i.id], i.id).toBeDefined();
    }
  });

  it('(a) A1 C,D,G,H → evenwicht', () => {
    const ids = ['a1-1-3', 'a1-1-4', 'a1-2-3', 'a1-2-4'];
    const t = tellingenVoorKeuzes(1, ids);
    expect(t).toEqual({ mens: 2, regels: 0, resultaat: 2 });
    expect(bepaalKant(t)).toBe('evenwicht');
    const s = freshEpisode(1);
    s.rounds[1].cards = ids.slice(0, 2);
    s.rounds[2].cards = ids.slice(2);
    expect(computeTerugblikDeel(s).kant).toBe('evenwicht');
  });

  it('(b) vier mens-hoofdkaarten → mens', () => {
    const ids = ['a1-1-2', 'a1-1-3', 'a1-2-1', 'a1-2-4'];
    expect(bepaalKant(tellingenVoorKeuzes(1, ids))).toBe('mens');
  });

  it('(c) drie resultaat-hoofd + één mens-hoofd → resultaat', () => {
    const ids = ['a1-1-4', 'a1-2-2', 'a1-2-3', 'a1-1-3'];
    const t = tellingenVoorKeuzes(1, ids);
    expect(t.resultaat).toBe(3);
    expect(bepaalKant(t)).toBe('resultaat');
  });

  it('twee kanten ≥3 → evenwicht, observatie noemt beide', () => {
    const t = { mens: 3, regels: 3, resultaat: 0 };
    expect(bepaalKant(t)).toBe('evenwicht');
    const obs = evenwichtObservatie(t);
    expect(obs).toMatch(/menselijke kant/);
    expect(obs).toMatch(/regels/);
  });

  it('precies één kant ≥3 → dominant zonder voorsprong', () => {
    expect(bepaalKant({ mens: 3, regels: 2, resultaat: 1 })).toBe('mens');
  });

  it('mismatch hoofdkant mens vs tag mens (controle Richard)', () => {
    const tagGeenHoofdMens: string[] = [];
    const hoofdMensGeenTag: string[] = [];
    for (const i of ALL_INTERVENTIES) {
      const tags = kantenVoorKaart(i.episode, i.id);
      const hk = INTERVENTIE_HOOFDKANT[i.id];
      const tagMens = tags.includes('mens');
      const hkMens = hk === 'mens';
      if (tagMens && !hkMens) tagGeenHoofdMens.push(`${i.id} (${i.naam})`);
      if (hkMens && !tagMens) hoofdMensGeenTag.push(`${i.id} (${i.naam})`);
    }
    expect(tagGeenHoofdMens.length).toBeGreaterThan(0);
    expect(tagGeenHoofdMens.some((s) => s.startsWith('a2-1-3'))).toBe(true);
  });

  it('A4 B,C,G,J: geen dubbele resultaat-telling op B (voorheen tag+hoofd)', () => {
    const oudStijlExtra = (() => {
      let r = 0;
      for (const id of ['B', 'D', 'G', 'J']) {
        if (kantenVoorKaart(4, id).includes('resultaat')) r++;
      }
      return r;
    })();
    const nieuw = tellingenVoorKeuzes(4, ['B', 'D', 'G', 'J']).resultaat;
    expect(oudStijlExtra).toBeGreaterThan(nieuw);
    expect(nieuw).toBe(1);
  });
});
import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyNabesprekingQueryParam,
  loadNabesprekingActief,
  saveNabesprekingActief,
} from './nabesprekingSettings';

describe('nabespreking queryparameter', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('standaard uit; ?nabespreking=aan zet aan', () => {
    expect(loadNabesprekingActief()).toBe(false);
    applyNabesprekingQueryParam('?nabespreking=aan');
    expect(loadNabesprekingActief()).toBe(true);
    applyNabesprekingQueryParam('?nabespreking=uit');
    expect(loadNabesprekingActief()).toBe(false);
  });

  it('saveNabesprekingActief', () => {
    saveNabesprekingActief(true);
    expect(loadNabesprekingActief()).toBe(true);
  });
});
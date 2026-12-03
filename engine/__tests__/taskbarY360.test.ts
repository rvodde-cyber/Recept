import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '../..');
const PATH = join(ROOT, 'docs', 'screens', 'mobiel', 'taskbar-y-360.json');

describe('taskbar-y @ 360×740', () => {
  it('onderrand TaskBar ≤700 px in onderzoek, besluit en leg-uit (A1 en A2)', () => {
    const data = JSON.parse(readFileSync(PATH, 'utf8')) as {
      viewport: { width: number; height: number };
      taskBottomY: Record<string, number>;
    };
    expect(data.viewport).toEqual({ width: 360, height: 740 });
    const keys = ['a1-onderzoek', 'a1-besluit', 'a1-leg-uit', 'a2-onderzoek', 'a2-besluit', 'a2-leg-uit'];
    for (const key of keys) {
      expect(data.taskBottomY[key], key).toBeLessThanOrEqual(700);
    }
  });
});
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    try {
      if (statSync(p).isDirectory()) walk(p, acc);
      else if ((name.endsWith('.ts') || name.endsWith('.tsx')) && !name.includes('.test.')) acc.push(p);
    } catch {
      /* ignore */
    }
  }
  return acc;
}

describe('kostenschaal — zichtbare teksten', () => {
  it('geen “veelvoud van duizend” in src en content', () => {
    const dirs = [join(ROOT, 'src'), join(ROOT, 'content')];
    const files = dirs.flatMap((d) => walk(d));
    const corpus = files.map((f) => readFileSync(f, 'utf8')).join('\n');
    expect(corpus).not.toMatch(/veelvoud van duizend/i);
    expect(corpus).toMatch(/veelvoud van honderdduizend/i);
  });
});
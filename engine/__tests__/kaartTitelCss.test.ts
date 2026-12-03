import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const CSS = join(resolve(import.meta.dirname, '../..'), 'src', 'styles', 'recept.css');

describe('besliskaarten @ smal', () => {
  it('.cardt .kosten-toelichting gebruikt break-word en hyphens: manual', () => {
    const css = readFileSync(CSS, 'utf8');
    const block = css.slice(css.indexOf('.cardt .kosten-toelichting'));
    expect(block).toMatch(/overflow-wrap:\s*break-word/);
    expect(block).toMatch(/hyphens:\s*manual/);
    expect(block).not.toMatch(/\.cardt \.kosten-toelichting[\s\S]{0,120}hyphens:\s*auto/);
  });

  it('.cardt .t gebruikt break-word en hyphens: manual', () => {
    const css = readFileSync(CSS, 'utf8');
    const block = css.slice(css.indexOf('.cardt .t'));
    expect(block).toContain('overflow-wrap: break-word');
    expect(block).toContain('hyphens: manual');
    expect(block).not.toMatch(/\.cardt \.t[\s\S]{0,120}hyphens:\s*auto/);
  });

  it('.cards align-items start voor gelijke bovenkant', () => {
    const css = readFileSync(CSS, 'utf8');
    expect(css).toMatch(/\.cards\s*\{[^}]*align-items:\s*start/);
  });
});
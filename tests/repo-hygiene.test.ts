import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const rel = (file: string) => relative(ROOT, file).replaceAll(sep, '/');

describe('Romanian diacritics', () => {
  // Cedilla forms (ş ţ Ş Ţ) are wrong for Romanian; use comma-below (ș ț Ș Ț).
  const CEDILLA = /[ŞşŢţ]/;
  const TEXT_EXT = new Set([
    '.astro',
    '.ts',
    '.js',
    '.md',
    '.mdx',
    '.json',
    '.yaml',
    '.yml',
    '.css',
  ]);

  it('uses comma-below ș/ț, never cedilla ş/ţ, in src/', () => {
    const offenders = walk(join(ROOT, 'src'))
      .filter((f) => TEXT_EXT.has(extname(f)))
      .filter((f) => CEDILLA.test(readFileSync(f, 'utf8')))
      .map(rel);
    expect(offenders).toEqual([]);
  });
});

describe('media hygiene', () => {
  it('media/ intake folder is empty (raw files must be processed before merging)', () => {
    const leftovers = walk(join(ROOT, 'media'))
      .map(rel)
      .filter((f) => !['media/.gitkeep', 'media/README.md'].includes(f));
    expect(leftovers).toEqual([]);
  });

  it('video loops in public/media/videos/ are under 10 MB', () => {
    const tooBig = walk(join(ROOT, 'public/media/videos'))
      .filter((f) => statSync(f).size >= 10 * 1024 * 1024)
      .map(rel);
    expect(tooBig).toEqual([]);
  });
});

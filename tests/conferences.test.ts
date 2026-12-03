import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  daysUntil,
  formatConferenceDate,
  formatDaysLeft,
  splitConferences,
} from '../src/lib/conferences';

const entry = (year: number, status: 'past' | 'upcoming') => ({ data: { year, status } });

describe('splitConferences', () => {
  it('returns past editions newest first and the soonest upcoming one', () => {
    const { upcoming, past } = splitConferences([
      entry(2023, 'past'),
      entry(2028, 'upcoming'),
      entry(2027, 'upcoming'),
      entry(2025, 'past'),
    ]);
    expect(past.map((e) => e.data.year)).toEqual([2025, 2023]);
    expect(upcoming?.data.year).toBe(2027);
  });

  it('copes with no upcoming edition', () => {
    expect(splitConferences([entry(2023, 'past')]).upcoming).toBeUndefined();
  });
});

describe('countdown', () => {
  const now = new Date('2027-11-01T12:00:00Z');

  it('counts whole days, rounding up', () => {
    expect(daysUntil(new Date('2027-12-01T00:00:00+02:00'), now)).toBe(30);
    expect(daysUntil(new Date('2027-11-01T13:00:00Z'), now)).toBe(1);
    expect(daysUntil(new Date('2027-10-01T00:00:00Z'), now)).toBeLessThan(0);
  });

  it('uses correct Romanian phrasing', () => {
    expect(formatDaysLeft(-3)).toBe('');
    expect(formatDaysLeft(0)).toBe('Este chiar azi!');
    expect(formatDaysLeft(1)).toBe('Mai este o zi');
    expect(formatDaysLeft(2)).toBe('Mai sunt 2 zile');
    expect(formatDaysLeft(19)).toBe('Mai sunt 19 zile');
    expect(formatDaysLeft(20)).toBe('Mai sunt 20 de zile');
    expect(formatDaysLeft(112)).toBe('Mai sunt 112 zile');
  });

  it('formats the date in Romanian', () => {
    expect(formatConferenceDate(new Date('2023-12-01'))).toBe('1 decembrie 2023');
  });
});

describe('conference content files', () => {
  const dir = join(process.cwd(), 'src/content/conferences');
  const files = readdirSync(dir).filter((f) => f.endsWith('.md'));

  it.each(files)('%s: file name matches the year and every photo exists', (file) => {
    const text = readFileSync(join(dir, file), 'utf8');
    const year = /^year:\s*(\d{4})\s*$/m.exec(text)?.[1];
    expect(`${year}.md`).toBe(file);

    const photoPaths = [...text.matchAll(/src:\s*(\S+\.(?:jpe?g|png|webp))/g)].map((m) => m[1]);
    for (const path of photoPaths) {
      expect(existsSync(resolve(dir, path)), `${file} references missing ${path}`).toBe(true);
    }
  });
});

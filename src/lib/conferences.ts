export type ConferenceStatus = 'past' | 'upcoming';

interface HasYearAndStatus {
  data: { year: number; status: ConferenceStatus };
}

/** Newest edition first. */
export function sortConferences<T extends HasYearAndStatus>(entries: readonly T[]): T[] {
  return [...entries].sort((a, b) => b.data.year - a.data.year);
}

/** `upcoming` is the soonest edition that hasn't happened yet; `past` is newest first. */
export function splitConferences<T extends HasYearAndStatus>(entries: readonly T[]) {
  const sorted = sortConferences(entries);
  const upcoming = sorted.filter((e) => e.data.status === 'upcoming').at(-1);
  const past = sorted.filter((e) => e.data.status === 'past');
  return { upcoming, past };
}

export function formatConferenceDate(date: Date): string {
  return new Intl.DateTimeFormat('ro-RO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Bucharest',
  }).format(date);
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days left until `target` (0 on the day itself, negative once it has passed). */
export function daysUntil(target: Date, now: Date = new Date()): number {
  return Math.ceil((target.getTime() - now.getTime()) / DAY_MS);
}

/** Romanian phrasing for the countdown: "Mai sunt 12 zile", "Mai sunt 25 de zile", ... */
export function formatDaysLeft(days: number): string {
  if (days < 0) return '';
  if (days === 0) return 'Este chiar azi!';
  if (days === 1) return 'Mai este o zi';
  const rest = days % 100;
  return rest > 0 && rest < 20 ? `Mai sunt ${days} zile` : `Mai sunt ${days} de zile`;
}

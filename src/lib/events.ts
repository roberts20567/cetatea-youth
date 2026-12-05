import type { CollectionEntry } from "astro:content";

export interface Occurrence {
  eventId: string;
  title: string;
  summary: string;
  date: string;
  time: string;
  location: string;
  label?: string;
}

/** Plain, serialisable data the client-side calendar needs. */
export function flattenOccurrences(
  events: Pick<CollectionEntry<"events">, "id" | "data">[],
): Occurrence[] {
  return events
    .flatMap((event) =>
      event.data.occurrences.map((o) => ({
        eventId: event.id,
        title: event.data.title,
        summary: event.data.summary,
        date: o.date,
        time: event.data.time,
        location: event.data.location,
        label: o.label,
      })),
    )
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}

export function upcoming(
  occurrences: Occurrence[],
  today: string,
): Occurrence[] {
  return occurrences.filter((o) => o.date >= today);
}

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * 1 Decembrie conferences. One Markdown file per edition in src/content/conferences/<year>.md
 * (the file name becomes the URL: /1-decembrie/<year>/). The Markdown body is the "theme" text.
 * Photos live in src/assets/media/1-decembrie-<year>/ and are referenced relative to the file.
 */
const conferences = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/conferences' }),
  schema: ({ image }) => {
    const photo = z.object({ src: image(), alt: z.string().min(1) });

    return z.object({
      year: z.number().int(),
      title: z.string(),
      tagline: z.string(),
      summary: z.string(),
      // "past" editions get the full recap, "upcoming" ones a teaser page.
      status: z.enum(['past', 'upcoming']),
      date: z.coerce.date(),
      location: z.string(),
      cover: photo.optional(),
      sessions: z
        .array(
          z.object({
            title: z.string(),
            description: z.string(),
            time: z.string().optional(),
            photo: photo.optional(),
          }),
        )
        .default([]),
      speakers: z
        .array(
          z.object({
            name: z.string(),
            role: z.string(),
            bio: z.string().optional(),
            photo: photo.optional(),
          }),
        )
        .default([]),
      // The first few are shown right away, the rest sit behind a "see all" toggle.
      gallery: z.array(photo).default([]),
    });
  },
});

export const collections = { conferences };

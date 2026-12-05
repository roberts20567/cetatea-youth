import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Folosește formatul YYYY-MM-DD");
const clock = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Folosește formatul HH:MM");

const events = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/events" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Short plain-text teaser used in the calendar and on cards. */
      summary: z.string(),
      time: clock,
      location: z.string().default("Biserica Baptistă Cetatea"),
      /** One entry per day the event takes place (a series has several). */
      occurrences: z
        .array(
          z.object({
            date: isoDate,
            label: z.string().optional(),
            bring: z.string().optional(),
          }),
        )
        .min(1),
      poster: image(),
      posterAlt: z.string(),
      signupUrl: z.url().optional(),
      signupNote: z.string().optional(),
    }),
});

export const collections = { events };

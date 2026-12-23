import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const history = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/features/history/content" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      timeReference: z.string(),
      order: z.number(),
      isPlaceholder: z.boolean().default(false),
      /** Temporary illustration; swap for a real photograph when supplied. */
      image: image(),
      imageAlt: z.string(),
    }),
});

const events = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/features/events/content" }),
  schema: z.object({
    title: z.string(),
    monthReference: z.string(),
    /** YYYY-MM-DD, for events on a known day. Home drops them once past. */
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
    time: z.string().optional(),
    /** One line for the Home page. */
    summary: z.string().optional(),
    /** Gets the large card on Home. */
    featured: z.boolean().default(false),
    category: z.enum(["Major", "Recurring", "Annual"]),
    sortOrder: z.number(),
    isPlaceholder: z.boolean().default(false),
  }),
});

const deities = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/features/deities/content" }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      role: z.string(),
      ritualInfo: z.string(),
      sortOrder: z.number(),
      isPlaceholder: z.boolean().default(false),
      /** Temporary illustration; swap for a real photograph when supplied. */
      image: image(),
      imageAlt: z.string(),
    }),
});

const poojas = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/features/poojas/content" }),
  schema: z.object({
    name: z.string(),
    timeReference: z.string(),
    sortOrder: z.number(),
    isPlaceholder: z.boolean().default(false),
  }),
});

export const collections = { history, events, deities, poojas };

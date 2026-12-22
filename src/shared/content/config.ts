import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const history = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/features/history/content" }),
  schema: z.object({
    title: z.string(),
    timeReference: z.string(),
    order: z.number(),
    isPlaceholder: z.boolean().default(false),
  }),
});

const events = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/features/events/content" }),
  schema: z.object({
    title: z.string(),
    monthReference: z.string(),
    category: z.enum(["Major", "Recurring", "Annual"]),
    sortOrder: z.number(),
    isPlaceholder: z.boolean().default(false),
  }),
});

const deities = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/features/deities/content" }),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    ritualInfo: z.string(),
    sortOrder: z.number(),
    isPlaceholder: z.boolean().default(false),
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

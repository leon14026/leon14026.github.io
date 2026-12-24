import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM, e.g. 2024-11');

/**
 * Project case studies, one MDX (or Markdown) file per project in
 * `src/content/projects/<slug>.mdx`. The fields match the case study
 * template in PLAN.md §5.
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // Order on the site: hardware, software, data (PLAN.md §3).
      category: z.enum(['hardware', 'software', 'data']),
      // One sentence for the projects page and link previews.
      summary: z.string(),
      // How far it got, in a word or two: "Built", "Prototype", "Design study", "Live".
      stage: z.string(),
      role: z.string(),
      team: z.string(),
      // Months as YYYY-MM strings, so YAML doesn't turn them into full dates.
      // `date` is the month it finished (or started, when `ongoing`).
      start: month.optional(),
      date: month,
      ongoing: z.boolean().default(false),
      tools: z.array(z.string()).default([]),
      // Relative path, e.g. ./images/<slug>/<name>.jpg
      cover: image().optional(),
      coverAlt: z.string().optional(),
      coverCaption: z.string().optional(),
      // 'fill' crops the picture to the frame (photos).
      // 'fit' shows all of it on a white ground (CAD, drawings, plots).
      // 'whole' shows all of a screenshot at its own shape.
      coverFit: z.enum(['fill', 'fit', 'whole']).default('fill'),
      // Optional links. Empty values in the frontmatter are allowed.
      repo: z.url().nullish(),
      demo: z.url().nullish(),
      video: z.url().nullish(),
      // Let people run the live demo inside the page.
      embed: z.boolean().default(false),
      // The interactive demo on the page: its `kind`, and a short invitation for the lists.
      try: z.object({ id: z.string(), label: z.string() }).optional(),
    }),
});

export const collections = { projects };

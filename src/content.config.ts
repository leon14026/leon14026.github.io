import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Project case studies, one Markdown file per project in
 * `src/content/projects/<slug>.md`. The fields match the case study
 * template in PLAN.md §5.
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // Order on the site: hardware, software, data (PLAN.md §3).
      category: z.enum(['hardware', 'software', 'data']),
      // One sentence for the card on the projects grid.
      summary: z.string(),
      role: z.string(),
      team: z.string(),
      // Month the project was finished, written as YYYY-MM (e.g. 2024-11).
      // Kept as a string so YAML doesn't turn it into a full date.
      date: z
        .string()
        .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM, e.g. 2024-11'),
      tools: z.array(z.string()).default([]),
      // Relative path to an image in src/assets or next to the file.
      // Optional: without one, the card shows a plain placeholder and the
      // case study page starts with the video (if any) instead.
      cover: image().optional(),
      // Optional links. Empty values in the frontmatter are allowed.
      repo: z.url().nullish(),
      demo: z.url().nullish(),
      video: z.url().nullish(),
      featured: z.boolean().default(false),
    }),
});

export const collections = { projects };

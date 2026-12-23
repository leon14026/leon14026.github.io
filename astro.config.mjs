// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

/**
 * Drops HTML comments from Markdown output, so `<!-- TODO(Leon): ... -->`
 * notes in case studies never reach the published pages. Sätteri (Astro's
 * default Markdown processor) keeps embedded HTML as `raw` nodes, so a
 * comment arrives as a raw node whose whole value is `<!-- ... -->`.
 */
const stripHtmlComments = {
  name: 'strip-html-comments',
  raw(node, ctx) {
    if (/^\s*<!--[\s\S]*-->\s*$/.test(node.value)) ctx.removeNode(node);
  },
  comment(node, ctx) {
    ctx.removeNode(node);
  },
};

// https://astro.build/config
// This repo is the user site, so GitHub serves it at the domain root.
// Do not add a `base` option (see PLAN.md §2).
export default defineConfig({
  site: 'https://leon14026.github.io',
  integrations: [mdx(), sitemap()],
  markdown: {
    processor: satteri({ hastPlugins: [stripHtmlComments] }),
  },
});

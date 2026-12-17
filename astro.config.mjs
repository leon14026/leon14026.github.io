// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
// This repo is the user site, so GitHub serves it at the domain root.
// Do not add a `base` option (see PLAN.md §2).
export default defineConfig({
  site: 'https://leon14026.github.io',
});

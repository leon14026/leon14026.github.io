# leon14026.github.io

Source for my portfolio site, served at <https://leon14026.github.io/>. Built with [Astro](https://astro.build) and deployed to GitHub Pages by GitHub Actions on every push to `main`.

See [PLAN.md](./PLAN.md) for the plan and phases.

## Run it locally

Needs Node 22.23.4 or newer.

```sh
npm install
npm run dev      # local dev server at http://localhost:4321
npm run build    # production build into dist/
npm run preview  # serve the built site
```

## Where things live

- `src/data/site.ts`: name, intro, contact links, nav and design teams. A contact link left empty is hidden.
- `src/layouts/BaseLayout.astro`: header, footer and light/dark toggle.
- `src/pages/`: home, projects grid and one page per project.
- `src/styles/global.css`: colours (light and dark) and shared styles.
- Profile photo: add `src/assets/profile.jpg` (or `.png`/`.webp`) and it replaces the initials on the home page.

## Adding a project

Each project is one Markdown file in `src/content/projects/<slug>.md`. The frontmatter fields are checked by the schema in `src/content.config.ts`, which follows the case study template in PLAN.md §5. The build fails with a clear message if a field is missing or in the wrong format.

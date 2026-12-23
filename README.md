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

- `src/data/site.ts`: name, description, contact links and nav. A contact link left empty is hidden.
- `src/data/resume.ts`: work, teams, awards, certifications and skills, used by the home, About and Resume pages.
- `src/content/projects/`: one MDX file per project, with its pictures in `images/<slug>/`.
- `src/scripts/arm.ts`: the interactive rover arm on the home page, drawn on a canvas.
- `src/pages/index.astro`: the home page. The selected projects are picked by hand at the top of the file.
- `src/styles/global.css`: colours (light and dark) and shared styles.
- `public/og.jpg`: the picture shown when the site is shared.

## Changing the resume

Edit `src/data/resume.ts`, then print the PDF again:

```sh
npm run resume:pdf   # builds the site and writes public/resume.pdf with Chrome
```

## Adding a project

Add `src/content/projects/<slug>.mdx`. The fields are checked by the schema in `src/content.config.ts`, and the build stops with a clear message if one is missing. In the text, `<Figure name="<slug>/<picture>" alt="..." caption="..." />` adds a captioned picture and `<Figures>` puts several side by side. Notes written as `{/* TODO(Leon): ... */}` are never published.

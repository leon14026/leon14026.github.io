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
- `src/components/demos/`: the interactive demos, one file each, in a shared frame (`Demo.astro`). `src/scripts/demo.ts` has their helpers.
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

## Demos

A demo is an Astro component that a case study imports. Set `try: { id: <kind>, label: "..." }` in the frontmatter and the home and projects pages link straight to it. Every demo needs to work with a keyboard, hold still with reduced motion, and say in its `note` which numbers are measured and which are only a sketch.

- ECHO's curves are in `src/data/demos/echo.json`, copied from `reports/leaderboard.json` in the Stock-tracker repo.
- The ETF mix uses `metrics.csv` and the correlation chart from the etf-analysis repo.
- The gear ratios are read off Figure 4 of the MIE301 report.

`embed: true` on a software project adds a "Run it here" button that opens the live tool inside the page.

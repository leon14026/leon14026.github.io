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
- `src/components/Hero.astro` and `src/scripts/arm.ts`: the rover arm on the home page, its light switch and the race, drawn on a canvas. The rover case study uses the same drawing.
- `src/components/PartsBin.astro` and `src/scripts/bin.ts`: the bin of loose parts, one for each project. It uses matter-js and only loads when someone scrolls to it.
- `src/components/Flip.astro`: a project picture that changes as the mouse moves across it.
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

## The home page

The home page is allowed to be playful, and the case studies are not. Its parts talk to each other with custom events:

- `settheme` (`'light'` or `'dark'`), on `document`, sets the theme for the whole site. The arm's light switch sends it, and `themechange` follows once it is done.
- `findpart`, on `document`, makes a project's part jump in the bin. The table of projects sends it.
- `mouldstep` and `gostep`, on the mould demo itself, keep the mould drawing and its photos on the same step.

A new project needs a part in `KINDS` in `src/scripts/bin.ts`, or it is left out of the bin. The best race time stays in the visitor's own browser.

## Demos

A demo is an Astro component that a case study imports. Set `try: { id: <kind>, label: "..." }` in the frontmatter and the home and projects pages link straight to it. Every demo needs to work with a keyboard, hold still with reduced motion, and say in its `note` which numbers are measured and which are only a sketch.

- ECHO's curves are in `src/data/demos/echo.json`, copied from `reports/leaderboard.json` in the Stock-tracker repo.
- The ETF mix uses `metrics.csv` and the correlation chart from the etf-analysis repo.
- The gear ratios are read off Figure 4 of the MIE301 report.

`embed: true` on a software project adds a "Run it here" button that opens the live tool inside the page.

# Portfolio Site — Plan

Moving my portfolio from Google Sites (https://sites.google.com/view/tahseenshaanleon) to a site I fully control, hosted on GitHub Pages and deployed by GitHub Actions. The new site also brings in my GitHub projects.

This file is the plan of record. From December 23, 2026 the work is agile: ship a full version, review it live, then improve it as documents come in. Tick boxes as things get done.

---

## 1. Why move (and what has to change besides the platform)

Moving the site only helps if the content changes too. Problems with the current site:

- **The project pages say almost nothing.** Most are a grid of images with one line each (the CNC Router page is about 100 words). They have no problem statement, no decisions, no numbers and no results.
- **Search engines probably can't find it.** The Google Site is marked `noindex`, so searching my name likely doesn't turn it up.
- **There are broken or duplicate links.** "RSX Science Carriage" and "RSX Robotic Arm" both go to the Rover Arm page. "BAJA SAE Transmission" has no page at all.
- **There's no resume download.**
- **My full transcript is public.** I should decide whether it stays (see open decisions).

The site should show one thing that sets me apart: **I'm a mechanical engineer who builds my own engineering tools** (CAD software, FEA/optimization code, drawing generators), on top of the usual hardware and design-team work.

---

## 2. Tech stack

| Piece | Choice | Why |
|---|---|---|
| Framework | **Astro** | Fast static site; each project is a Markdown file in a content collection, so adding a project is mostly writing |
| Styling | Plain CSS or Tailwind (pick one, keep it simple) | |
| Hosting | GitHub Pages, deployed from GitHub Actions (already turned on) | Free; deploys on every push to `main` |
| Deploy workflow | `withastro/action` + `actions/deploy-pages` | Official Astro and GitHub Pages actions |
| Video | YouTube embeds (no video files in the repo) | Keeps the repo small |
| Images | Compressed WebP/JPG in `src/assets/`, using Astro's `<Image>` | Fast page loads |

**URL (decided):** this repo is named `leon14026.github.io`, so GitHub serves it as my main site at **`https://leon14026.github.io/`**, with no subfolder. There will never be a custom domain. `astro.config.mjs` only needs:

```js
export default defineConfig({
  site: 'https://leon14026.github.io',
});
```

**Do not add a `base` option.** It would push every page into a subfolder and break the links. Building internal links with `import.meta.env.BASE_URL` is still good practice (it equals `/` here).

---

## 3. Site structure

```
/                     Home: interactive rover arm, selected work, parts bin, software, every project, work and teams
/projects             All projects, filterable by category
/projects/<slug>      One case study per project
/about                Bio, skills, awards, certifications
/resume               Resume as a page
/resume.pdf           The same resume, printed from /resume with `npm run resume:pdf`
```

**Project categories** (shown in this order on the site):

1. **Hardware & Design**: physical things I designed, analyzed and built
2. **Engineering Software**: tools I wrote for engineering work
3. **Data & ML**: analysis and modelling projects

---

## 4. Project list

### Hardware & Design (move over from Google Sites and rewrite)

| Project | Source page |
|---|---|
| RSX Rover Arm Design | /projects/rsx-rover-arm-design |
| RSX Science Carriage | *(no page yet; needs its own content)* |
| RSX Carbon Fiber Moulds (forged moulds) | /projects/rsx-carbon-fiber-moulds |
| CNC Router (MIE243) | /projects/cnc-router |
| Kinematic & Dynamic Analysis of Unpowered Lower Limb Exoskeleton | /projects/kinematic-and-dynamic-analysis-of-unpowered-lower-limb-exoskeleton |
| NeuroTechUofT Post-Stroke Rehab Exoskeleton | /projects/neurotechuoft-post-stroke-rehab-exoskeleton |
| UTBiome ACL Rehabilitation Knee Sleeve | /projects/utbiome-acl-rehabilitation-knee-sleeve |
| Advanced Platelet Storage Container | /projects/advanced-platelet-storage-container |
| OHEC Remodeling | /projects/ohec-remodeling |
| BAJA SAE Transmission | *(no page yet; needs content, or drop it)* |

(Source pages are under `https://sites.google.com/view/tahseenshaanleon`.)

### Engineering Software (from GitHub)

| Project | Repo | Live demo? |
|---|---|---|
| Partscript CAD (OpenSCAD in, STEP out) | leon14026/partscript-cad | Yes, if it runs in the browser |
| ArchiLite / 2D-CAD | leon14026/2D-CAD | Yes |
| Quantum-FEA (bone truss QUBO study) | leon14026/Quantum-FEA | No, link to results/figures |
| scad2drawing | leon14026/scad2drawing | No |
| GazePrompter (eye-tracking teleprompter) | leon14026/Gaze-prompter | Yes, plus the launch video |

### Data & ML (from GitHub)

| Project | Repo |
|---|---|
| Stock-tracker (TSX day-trading watchlist model) | leon14026/Stock-tracker |
| Canadian ETF risk-return analysis (R) | leon14026/etf-analysis |

### Not featured

`anthropic`, `matlab`, `code-in-the-dark`, `diabetes-companion` / `diabetes-companion-v1`, `ageless-with-tulee-frontpage`. Pick these projects by hand; **do not** list repos automatically from the GitHub API.

---

## 5. Case study template

Each project is one MDX file in `src/content/projects/<slug>.mdx`, about 200–400 words. The headings below are a guide, not a form: use headings that say something about the project. `src/content.config.ts` has the current list of fields.

```markdown
---
title: "CNC Router"
category: hardware          # hardware | software | data
summary: "One sentence for the card on the projects grid."
role: "Mechanical design lead — frame, gantry, FEA"
team: "4-person course team (MIE243)"
date: 2024-11             # month I finished it — ASK me, don't guess
tools: [SolidWorks, Fusion 360, FEA]
cover: ./images/cnc-router/cover.jpg
repo:                       # optional
demo:                       # optional
video:                      # optional YouTube URL
featured: true
---

## Problem & constraints
What it had to do, budget, size, load, etc.

## My role
What I personally did.

## Key decisions
2–4 decisions with the reason for each (what I compared, why I picked it).

## Analysis
Real numbers: deflection, safety factor, cost, cycle time, accuracy.

## Result
What came out of it. A photo or render of the final thing.

## What I'd change
One or two honest lessons.
```

**Rule for whoever writes these: do not make up numbers, dates or outcomes.** If a detail isn't in the source page, the linked Drive document or the repo, leave a `{/* TODO(Leon): ... */}` comment and list it in the PR description.

---

## 6. Phases

### Phase 0: Decisions (me, before building much)
- [x] Domain: no custom domain, stays on `github.io`
- [x] URL: repo renamed to `leon14026.github.io`, so the site is served at `https://leon14026.github.io/`
- [ ] Transcript: keep a public page, or just list CGPA and Dean's List?
- [ ] BP tree (ESP32 blood pressure device): make the repo public and feature it?
- [ ] Visual direction: pick 2–3 portfolio sites I like as references
- [ ] Get a current resume PDF (the site prints its own from the August 2026 resume for now)

### Phase 1: Scaffold and deploy
- [x] `npm create astro@latest` (minimal template, TypeScript strict)
- [x] Set `site` in `astro.config.mjs`, with no `base` (see §2)
- [x] Add `.github/workflows/deploy.yml` using `withastro/action` and `actions/deploy-pages`
- [x] Push to `main` and confirm the placeholder page is live at `https://leon14026.github.io/`
- [x] Add a content collection schema for `projects` that matches the template frontmatter

### Phase 2: Layout and design
- [x] Base layout: header nav, footer with email, GitHub and LinkedIn
- [x] Home page: hero, featured projects grid, design teams, contact
- [x] Projects page: card grid with category filter
- [x] Project page layout: cover, meta sidebar (role, team, tools, links), body, video embed
- [x] Responsive check on phone width
- [x] Dark/light mode (nice to have)

### Phase 3: Content migration (the bulk of the work)
- [ ] Export the original images from my CAD/FEA files (better quality than taking them from Google Sites)
- [x] Write the first version of every hardware case study
- [x] Write the software and data case studies from each repo's README and code
- [x] About page: bio, skills, awards, certifications
- [x] Add the resume PDF to `public/` (no phone number, because the repo is public)
- [x] Interactive demos on 13 case studies, picture zoom, project search, and live tools inside the page
- [x] Playful home page: light switch and race for the arm, pictures that flip, a mould to press, a bin of project parts
- [ ] 3D model viewers, once there are STEP or GLB exports to show
- [ ] Clear the `TODO(Leon)` notes in the case studies as the documents arrive
- [ ] Give Quantum-FEA a case study when it has results (one line on /projects/ for now)

### Phase 4: GitHub profile cleanup (do alongside Phase 3)
- [ ] Profile: photo, bio, location, link to the new site
- [ ] Profile README (`leon14026/leon14026` repo)
- [ ] Pin 4–6 repos: Partscript, 2D-CAD, Quantum-FEA, Gaze-prompter, Stock-tracker, scad2drawing
- [ ] Every featured repo gets a description, topics, a README with a screenshot/GIF, and a link back to its case study
- [ ] Fix the scad2drawing description (currently just "Takes")
- [ ] Archive or make private the repos listed under "Not featured"

### Phase 5: Launch
- [x] SEO basics: page titles, meta descriptions, Open Graph image, `sitemap.xml`, `robots.txt`
- [x] Every image has alt text
- [ ] Lighthouse check (aim for 90+ on performance and accessibility)
- [ ] Update the links on my resume, LinkedIn and GitHub
- [ ] Put a "moved to …" note on the Google Site, or take it down

---

## 7. Working rules (for me and any agent working on this)

- Work on a branch and open a PR. Keep the PR description up to date as it changes.
- Leave the Claude-Session link line off commit messages (this repo is public).
- No made-up content: numbers, dates and outcomes must come from a source, or get a `TODO(Leon)`.
- Ask for missing dates; don't fill them in.
- If something fails (a fetch, a deploy), find out why before retrying.
- No video files and no images over 500 KB in the repo.
- Small follow-up PRs, one per project or batch of documents. Claude may merge PRs in this repo as needed.

---

## 8. Done when

- The site is live and every featured project has a real case study (no `TODO(Leon)` left)
- My name in Google returns the site
- The GitHub profile and the site link to each other
- The resume links to the site

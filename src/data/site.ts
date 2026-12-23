/**
 * Site-wide details used by the layout, home page and footer.
 * Edit this file to change the intro, contact links or design teams.
 */

export const site = {
  name: 'Tahseen Shaan Leon',
  // Short name for the header.
  shortName: 'Leon',
  // Default page description (search results, link previews).
  description:
    'Portfolio of Tahseen Shaan Leon, a University of Toronto Mechanical Engineering student who designs and validates hardware and builds his own engineering tools.',
  intro: [
    'Mechanical Engineering student at the University of Toronto (Solid Mechanics & Design, Bioengineering), on a 12-month PEY co-op in Operational Excellence at FGF Brands.',
    'I design and validate hardware, from rover arms to rehabilitation devices, and I build the software tools I use to do it: CAD software, FEA and optimization code, and drawing generators.',
  ],
};

/**
 * Contact links for the footer and the home page contact section.
 * A link left empty ('') is not shown anywhere on the site.
 */
export const contact = {
  github: 'https://github.com/leon14026',
  email: 'ts.leon@mail.utoronto.ca',
  linkedin: 'https://www.linkedin.com/in/leonuoft/',
};

/** Header navigation. Add About and Resume here once those pages exist (Phase 3). */
export const nav = [
  { label: 'Projects', href: 'projects/' },
];

/** Project categories, in the order they appear on the site (PLAN.md §3). */
export const categories = [
  { id: 'hardware', label: 'Hardware & Design' },
  { id: 'software', label: 'Engineering Software' },
  { id: 'data', label: 'Data & ML' },
] as const;

export type CategoryId = (typeof categories)[number]['id'];

/**
 * Design teams for the home page, most recent first. Roles come from the
 * August 2026 resume and the resume info bank.
 * `role` is optional: leave it out and only the team name is shown.
 */
export const designTeams: { name: string; role?: string }[] = [
  {
    name: 'UTBiome',
    role: 'Design Team Co-Lead, True North Biomedical Competition 2027. Previously mechanical design and UX, ACL rehabilitation knee sleeve',
  },
  {
    name: 'CUBE',
    role: 'Conference Director, Club for Undergraduate Biomedical Engineering',
  },
  {
    name: 'NeuroTechUofT',
    role: 'Hardware Designer, post-stroke rehabilitation exoskeleton',
  },
  {
    name: 'RSX',
    role: 'Manufacturing Validation Designer, rover arm (Robotics for Space eXploration). Previously Jr. Lead, Marketing & Events',
  },
  {
    name: 'UofT Baja Racing',
    role: 'Drivetrain sub-team design member',
  },
];

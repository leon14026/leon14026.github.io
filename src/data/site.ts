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
    'Portfolio of Tahseen Shaan Leon, a mechanical engineer who builds his own engineering tools.',
  // TODO(Leon): confirm or rewrite the intro. It is taken from the
  // positioning in PLAN.md §1.
  intro: [
    "I'm a mechanical engineer who builds my own engineering tools.",
    'Alongside hardware and design-team work, I write CAD software, FEA and optimization code, and drawing generators.',
  ],
};

/**
 * Contact links for the footer and the home page contact section.
 * A link left empty ('') is not shown anywhere on the site.
 */
export const contact = {
  github: 'https://github.com/leon14026',
  // TODO(Leon): add the email address you want public on the site.
  email: '',
  // TODO(Leon): add your LinkedIn profile URL.
  linkedin: '',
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
 * Design teams for the home page. Names come from PLAN.md §6 (Phase 3).
 * `role` is optional: leave it out and only the team name is shown.
 */
// TODO(Leon): add your role on each team (and fix any team name).
export const designTeams: { name: string; role?: string }[] = [
  { name: 'CUBE' },
  { name: 'RSX' },
  { name: 'NeuroTechUofT' },
  { name: 'UTBiome / TNBC' },
  { name: 'BAJA SAE' },
];

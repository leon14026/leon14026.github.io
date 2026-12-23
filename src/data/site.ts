/**
 * Site-wide details used by the layout, home page and footer.
 * Work history, awards and skills live in `resume.ts`.
 */

export const site = {
  name: 'Tahseen Shaan Leon',
  // Default page description (search results, link previews).
  description:
    'Portfolio of Tahseen Shaan Leon, a University of Toronto mechanical engineering student who designs rover arms, rehabilitation devices and his own CAD tools.',
};

/**
 * Contact links for the footer, About and Resume pages.
 * A link left empty ('') is not shown anywhere on the site.
 */
export const contact = {
  github: 'https://github.com/leon14026',
  email: 'ts.leon@mail.utoronto.ca',
  linkedin: 'https://www.linkedin.com/in/leonuoft/',
};

/** Header navigation. Contact is the footer, which is on every page. */
export const nav = [
  { label: 'Projects', href: 'projects/' },
  { label: 'About', href: 'about/' },
  { label: 'Resume', href: 'resume/' },
];

/** Project categories, in the order they appear on the site (PLAN.md §3). */
export const categories = [
  { id: 'hardware', label: 'Hardware and design', short: 'Hardware' },
  { id: 'software', label: 'Engineering software', short: 'Software' },
  { id: 'data', label: 'Data and ML', short: 'Data' },
] as const;

export type CategoryId = (typeof categories)[number]['id'];

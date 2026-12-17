import { getCollection, type CollectionEntry } from 'astro:content';
import { categories, type CategoryId } from '../data/site';

export type Project = CollectionEntry<'projects'>;

const categoryOrder = categories.map((c) => c.id) as CategoryId[];

/** Newest first, by the YYYY-MM `date` field. */
function byDateDesc(a: Project, b: Project) {
  return b.data.date.localeCompare(a.data.date);
}

/** All projects, grouped in category order and newest first within each. */
export async function getProjects(): Promise<Project[]> {
  const all = await getCollection('projects');
  return all.sort(
    (a, b) =>
      categoryOrder.indexOf(a.data.category) - categoryOrder.indexOf(b.data.category) ||
      byDateDesc(a, b),
  );
}

/** Projects marked `featured: true`, newest first. */
export async function getFeaturedProjects(): Promise<Project[]> {
  const all = await getCollection('projects', (p) => p.data.featured);
  return all.sort(byDateDesc);
}

export function categoryLabel(id: CategoryId): string {
  return categories.find((c) => c.id === id)?.label ?? id;
}

/** Turns "2024-11" into "Nov 2024". */
export function formatMonth(yyyyMm: string): string {
  const [year, month] = yyyyMm.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-CA', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Gets the video id from a YouTube URL (watch, youtu.be, shorts, embed or
 * live links). Returns null for anything else, so the page can fall back
 * to a plain link.
 */
export function youtubeId(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www|m)\./, '');
  const valid = (id: string | null | undefined) =>
    id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  if (host === 'youtu.be') return valid(u.pathname.slice(1));
  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (u.pathname === '/watch') return valid(u.searchParams.get('v'));
    const m = u.pathname.match(/^\/(shorts|embed|live)\/([^/]+)/);
    return valid(m?.[2]);
  }
  return null;
}

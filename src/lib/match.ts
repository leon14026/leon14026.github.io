/**
 * True when every word of `query` is in `text`. One- and two-letter words, like
 * the language R, have to be whole words.
 */
export function matches(text: string, query: string): boolean {
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => (w.length > 2 ? text.includes(w) : text.split(/[^a-z0-9+#]+/).includes(w)));
}

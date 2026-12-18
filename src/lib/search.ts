import type { Trader } from '../types';

export type TraderSort = 'relevance' | 'rating' | 'name';

/** Scores a trader against a query; 0 = no match. Name hits outrank item and location hits. */
export function scoreTrader(t: Trader, query: string): number {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return 1;
  let score = 0;
  for (const term of terms) {
    let s = 0;
    if (t.name.toLowerCase().includes(term)) s = Math.max(s, 5);
    if (t.specialties.some((sp) => sp.toLowerCase().includes(term))) s = Math.max(s, 4);
    if (t.category.toLowerCase().includes(term)) s = Math.max(s, 3);
    if (t.newLocation.toLowerCase().includes(term)) s = Math.max(s, 2);
    if (t.oldLocation.toLowerCase().includes(term)) s = Math.max(s, 2);
    if (s === 0) return 0; // every term must match somewhere
    score += s;
  }
  return score;
}

export function filterTraders(
  traders: Trader[],
  opts: { query: string; category: string; favoritesOnly: boolean; favorites: string[]; sort: TraderSort }
): Trader[] {
  const fav = new Set(opts.favorites);
  const scored = traders
    .filter((t) => opts.category === 'All' || t.category === opts.category)
    .filter((t) => !opts.favoritesOnly || fav.has(t.id))
    .map((t) => ({ t, score: scoreTrader(t, opts.query) }))
    .filter((x) => x.score > 0);

  scored.sort((a, b) => {
    if (opts.sort === 'rating') return b.t.rating - a.t.rating;
    if (opts.sort === 'name') return a.t.name.localeCompare(b.t.name);
    return b.score - a.score || Number(fav.has(b.t.id)) - Number(fav.has(a.t.id));
  });
  return scored.map((x) => x.t);
}

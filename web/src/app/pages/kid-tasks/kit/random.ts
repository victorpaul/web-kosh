export const rnd = (lo: number, hi: number): number => lo + Math.floor(Math.random() * (hi - lo + 1));

export const pick = <T>(list: readonly T[]): T => list[rnd(0, list.length - 1)];

export function shuffle<T>(list: readonly T[]): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

/* keeps the first `count` items and adds new ones from `make` until there are `count` different ones
   (gives up quietly when `make` can't come up with enough) */
export function fillDistinct<T>(items: readonly T[], count: number, make: () => T, keyOf: (item: T) => string): T[] {
  const kept = items.slice(0, count);
  const seen = new Set(kept.map(keyOf));
  for (let attempt = 0; kept.length < count && attempt < count * 200; attempt++) {
    const item = make();
    if (seen.has(keyOf(item))) continue;
    seen.add(keyOf(item));
    kept.push(item);
  }
  return kept;
}

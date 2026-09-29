/**
 * Small injectable random source so activity round generation stays
 * deterministic in tests.
 */
export type RandomSource = () => number;

export const defaultRandom: RandomSource = () => Math.random();

/** Pick one element. Returns `undefined` for an empty list. */
export function pickOne<T>(
  items: readonly T[],
  random: RandomSource = defaultRandom
): T | undefined {
  if (items.length === 0) {
    return undefined;
  }
  const index = clampIndex(Math.floor(random() * items.length), items.length);
  return items[index];
}

/** Pick `count` distinct elements, preserving a shuffled order. */
export function pickSome<T>(
  items: readonly T[],
  count: number,
  random: RandomSource = defaultRandom
): T[] {
  const pool = [...items];
  const picked: T[] = [];
  const wanted = Math.max(0, Math.min(Math.floor(count), pool.length));

  for (let i = 0; i < wanted; i += 1) {
    const index = clampIndex(Math.floor(random() * pool.length), pool.length);
    const [item] = pool.splice(index, 1);
    if (item !== undefined) {
      picked.push(item);
    }
  }

  return picked;
}

export function shuffle<T>(items: readonly T[], random: RandomSource = defaultRandom): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = clampIndex(Math.floor(random() * (i + 1)), i + 1);
    const a = result[i];
    const b = result[j];
    if (a === undefined || b === undefined) {
      continue;
    }
    result[i] = b;
    result[j] = a;
  }
  return result;
}

function clampIndex(index: number, length: number): number {
  if (!Number.isFinite(index)) {
    return 0;
  }
  return Math.min(Math.max(Math.trunc(index), 0), Math.max(length - 1, 0));
}

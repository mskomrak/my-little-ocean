import { describe, expect, it } from 'vitest';
import { createColorRound } from '../src/activities/colorMatch/round';
import type { RandomSource } from '../src/game/random';

/** Deterministic little PRNG so round generation can be asserted exactly. */
function seededRandom(seed: number): RandomSource {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const POOL = ['red', 'blue', 'yellow', 'green'];

describe('colorMatch round generation', () => {
  it('includes the target among the choices', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const round = createColorRound(POOL, 3, seededRandom(seed));
      expect(round).not.toBeNull();
      if (!round) {
        continue;
      }
      expect(new Set(round.choiceIds).size).toBeLessThanOrEqual(POOL.length);
      expect(round.choiceIds).toContain(round.targetColorId);
      for (const id of round.choiceIds) {
        expect(POOL).toContain(id);
      }
    }
  });

  it('returns exactly the requested number of choices', () => {
    for (const count of [2, 3, 5]) {
      const round = createColorRound(POOL, count, seededRandom(count));
      expect(round?.choiceIds).toHaveLength(count);
    }
  });

  it('may repeat a colour, so more than one fish can be correct', () => {
    let repeated: ReturnType<typeof createColorRound> = null;
    for (let seed = 1; seed <= 60 && !repeated; seed += 1) {
      const round = createColorRound(['red', 'blue'], 3, seededRandom(seed));
      if (round && new Set(round.choiceIds).size < round.choiceIds.length) {
        repeated = round;
      }
    }

    expect(repeated).not.toBeNull();
    if (!repeated) {
      return;
    }

    expect(repeated.choiceIds).toHaveLength(3);
    // The round is drawn from two colours, so one colour must appear twice.
    expect(new Set(repeated.choiceIds).size).toBeLessThan(3);
    // Every visible fish of the target colour is a correct answer.
    const correct = repeated.choiceIds.filter((id) => id === repeated.targetColorId);
    expect(correct.length).toBeGreaterThan(0);
  });

  it('always offers at least one contrasting colour', () => {
    for (const count of [2, 3, 4]) {
      for (let seed = 1; seed <= 40; seed += 1) {
        const round = createColorRound(POOL, count, seededRandom(seed));
        expect(round).not.toBeNull();
        if (!round) {
          continue;
        }
        const distinct = new Set(round.choiceIds);
        expect(distinct.size).toBeGreaterThanOrEqual(2);
        expect(round.choiceIds.some((id) => id !== round.targetColorId)).toBe(true);
      }
    }
  });

  it('is deterministic for a given random source', () => {
    const first = createColorRound(POOL, 3, seededRandom(7));
    const second = createColorRound(POOL, 3, seededRandom(7));
    expect(first).toEqual(second);
  });

  it('needs at least two usable colours', () => {
    expect(createColorRound([], 3)).toBeNull();
    expect(createColorRound(['red'], 3)).toBeNull();
    expect(createColorRound(['', 'red'], 3)).toBeNull();
  });

  it('deduplicates and ignores blank ids', () => {
    const round = createColorRound(['red', 'red', '', 'blue', 'blue'], 4, seededRandom(11));
    expect(round).not.toBeNull();
    expect(round?.choiceIds).toHaveLength(4);
    for (const id of round?.choiceIds ?? []) {
      expect(['red', 'blue']).toContain(id);
    }
  });

  it('normalises a degenerate choice count', () => {
    expect(createColorRound(POOL, 1, seededRandom(2))?.choiceIds).toHaveLength(2);
    expect(createColorRound(POOL, 2.9, seededRandom(2))?.choiceIds).toHaveLength(2);
    expect(createColorRound(POOL, Number.NaN, seededRandom(2))?.choiceIds).toHaveLength(2);
    expect(
      createColorRound(POOL, Number.POSITIVE_INFINITY, seededRandom(2))?.choiceIds
    ).toHaveLength(2);
  });

  it('tolerates out-of-range random values', () => {
    for (const value of [5, -1, Number.NaN]) {
      const round = createColorRound(POOL, 3, () => value);
      expect(round).not.toBeNull();
      expect(round?.choiceIds).toHaveLength(3);
      expect(round?.choiceIds).toContain(round?.targetColorId);
    }
  });
});

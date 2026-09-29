import { describe, expect, it } from 'vitest';
import { createRound, isCorrectChoice } from '../src/activities/findAnimal/round';
import { pickSome, shuffle, type RandomSource } from '../src/game/random';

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

const POOL = ['clownfish', 'octopus', 'crab', 'turtle', 'pufferfish'];

describe('findAnimal round generation', () => {
  it('includes the target among unique choices', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const round = createRound(POOL, 3, seededRandom(seed));
      expect(round).not.toBeNull();
      if (!round) {
        continue;
      }
      expect(round.choiceIds).toHaveLength(3);
      expect(new Set(round.choiceIds).size).toBe(3);
      expect(round.choiceIds).toContain(round.targetId);
      for (const id of round.choiceIds) {
        expect(POOL).toContain(id);
      }
    }
  });

  it('is deterministic for a given random source', () => {
    const first = createRound(POOL, 3, seededRandom(7));
    const second = createRound(POOL, 3, seededRandom(7));
    expect(first).toEqual(second);
  });

  it('clamps the choice count to the available animals', () => {
    const round = createRound(['a', 'b'], 5, seededRandom(3));
    expect(round?.choiceIds).toHaveLength(2);
  });

  it('needs at least two animals', () => {
    expect(createRound([], 3)).toBeNull();
    expect(createRound(['only'], 3)).toBeNull();
  });

  it('deduplicates and ignores blank ids', () => {
    const round = createRound(['a', 'a', '', 'b', 'b'], 3, seededRandom(11));
    expect(round?.choiceIds).toHaveLength(2);
  });

  it('evaluates answers', () => {
    const round = createRound(POOL, 2, seededRandom(5));
    expect(round).not.toBeNull();
    if (!round) {
      return;
    }
    expect(isCorrectChoice(round, round.targetId)).toBe(true);
    const other = round.choiceIds.find((id) => id !== round.targetId) ?? 'other';
    expect(isCorrectChoice(round, other)).toBe(false);
  });
});

describe('random helpers', () => {
  it('picks distinct elements and never exceeds the pool', () => {
    const picked = pickSome([1, 2, 3], 5, seededRandom(2));
    expect(picked).toHaveLength(3);
    expect(new Set(picked).size).toBe(3);
    expect(pickSome([], 2)).toEqual([]);
  });

  it('shuffles without losing elements', () => {
    const shuffled = shuffle([1, 2, 3, 4, 5], seededRandom(9));
    expect([...shuffled].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5]);
  });

  it('tolerates out-of-range random values', () => {
    expect(pickSome([1, 2, 3], 2, () => 5)).toHaveLength(2);
    expect(pickSome([1, 2, 3], 2, () => -1)).toHaveLength(2);
    expect(pickSome([1, 2, 3], 2, () => Number.NaN)).toHaveLength(2);
  });
});

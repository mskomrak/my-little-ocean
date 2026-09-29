import { describe, expect, it } from 'vitest';
import {
  createCountingRound,
  isRoundComplete,
  MAX_TARGET_COUNT,
  MIN_TARGET_COUNT,
  normalizeCountRange,
  spokenCountKey
} from '../src/activities/counting/round';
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

describe('counting round generation', () => {
  it('is deterministic for a given random source', () => {
    const first = createCountingRound(2, 5, seededRandom(7));
    const second = createCountingRound(2, 5, seededRandom(7));
    expect(first).toEqual(second);
  });

  it('always asks for a count inside the requested range', () => {
    for (const [min, max] of [
      [MIN_TARGET_COUNT, MAX_TARGET_COUNT],
      [2, 2],
      [3, 4],
      [4, 5],
      [1, 9]
    ] as const) {
      for (let seed = 1; seed <= 40; seed += 1) {
        const round = createCountingRound(min, max, seededRandom(seed));
        expect(Number.isInteger(round.targetCount)).toBe(true);
        expect(round.targetCount).toBeGreaterThanOrEqual(Math.max(min, MIN_TARGET_COUNT));
        expect(round.targetCount).toBeLessThanOrEqual(Math.min(max, MAX_TARGET_COUNT));
      }
    }
  });

  it('reaches every supported count across seeds', () => {
    const seen = new Set<number>();
    for (let seed = 1; seed <= 60; seed += 1) {
      seen.add(
        createCountingRound(MIN_TARGET_COUNT, MAX_TARGET_COUNT, seededRandom(seed)).targetCount
      );
    }
    expect([...seen].sort()).toEqual([2, 3, 4, 5]);
  });

  it('uses the default range when none is given', () => {
    const round = createCountingRound(undefined, undefined, seededRandom(3));
    expect(round.targetCount).toBeGreaterThanOrEqual(MIN_TARGET_COUNT);
    expect(round.targetCount).toBeLessThanOrEqual(MAX_TARGET_COUNT);
  });

  it('does not throw on a non-finite, reversed or out-of-range range', () => {
    const cases: Array<[number, number]> = [
      [Number.NaN, Number.NaN],
      [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY],
      [5, 3],
      [0, 99],
      [-4, -1],
      [2.9, 4.1]
    ];

    for (const [min, max] of cases) {
      for (let seed = 1; seed <= 10; seed += 1) {
        const round = createCountingRound(min, max, seededRandom(seed));
        expect(Number.isInteger(round.targetCount)).toBe(true);
        expect(round.targetCount).toBeGreaterThanOrEqual(MIN_TARGET_COUNT);
        expect(round.targetCount).toBeLessThanOrEqual(MAX_TARGET_COUNT);
      }
    }
  });

  it('normalises a range into the supported counts', () => {
    expect(normalizeCountRange(MIN_TARGET_COUNT, MAX_TARGET_COUNT)).toEqual({ min: 2, max: 5 });
    expect(normalizeCountRange(5, 3)).toEqual({ min: 3, max: 5 });
    expect(normalizeCountRange(0, 99)).toEqual({ min: 2, max: 5 });
    expect(normalizeCountRange(Number.NaN, Number.NaN)).toEqual({ min: 2, max: 5 });
    expect(normalizeCountRange(4.7, 4.2)).toEqual({ min: 4, max: 4 });
  });

  it('keeps a fixed range fixed', () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      expect(createCountingRound(4, 4, seededRandom(seed)).targetCount).toBe(4);
    }
  });

  it('tolerates out-of-range random values', () => {
    for (const value of [5, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      const round = createCountingRound(MIN_TARGET_COUNT, MAX_TARGET_COUNT, () => value);
      expect(round.targetCount).toBeGreaterThanOrEqual(MIN_TARGET_COUNT);
      expect(round.targetCount).toBeLessThanOrEqual(MAX_TARGET_COUNT);
    }
  });
});

describe('counting spoken numbers', () => {
  it('maps a count to its spoken word', () => {
    expect(spokenCountKey(1)).toBe('number1');
    expect(spokenCountKey(2)).toBe('number2');
    expect(spokenCountKey(3)).toBe('number3');
    expect(spokenCountKey(4)).toBe('number4');
    expect(spokenCountKey(5)).toBe('number5');
  });

  it('returns null outside the supported counts', () => {
    expect(spokenCountKey(0)).toBeNull();
    expect(spokenCountKey(6)).toBeNull();
    expect(spokenCountKey(-3)).toBeNull();
    expect(spokenCountKey(Number.NaN)).toBeNull();
    expect(spokenCountKey(Number.POSITIVE_INFINITY)).toBeNull();
  });
});

describe('counting round completion', () => {
  it('completes exactly when the last requested fish is placed', () => {
    const round = { targetCount: 3 };
    expect(isRoundComplete(round, 0)).toBe(false);
    expect(isRoundComplete(round, 2)).toBe(false);
    expect(isRoundComplete(round, 3)).toBe(true);
    expect(isRoundComplete(round, 4)).toBe(true);
  });

  it('treats a non-finite placed count as incomplete', () => {
    expect(isRoundComplete({ targetCount: 3 }, Number.NaN)).toBe(false);
  });
});

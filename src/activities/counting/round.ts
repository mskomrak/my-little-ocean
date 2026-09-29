import { defaultRandom, type RandomSource } from '../../game/random';
import type { UiStringKey } from '../../localization';

/**
 * Counting round rules.
 *
 * A round is just a number: how many fish the octopus would like. The scene
 * shows that number as a row of empty slots and speaks it as a word, so the
 * module never needs to describe anything visually, and it stays pure and
 * deterministic through the injected random source.
 */

/** Inclusive bounds for a round's target, matching the localized number words. */
export const MIN_TARGET_COUNT = 2;
export const MAX_TARGET_COUNT = 5;

export interface CountingRound {
  targetCount: number;
}

export interface CountRange {
  min: number;
  max: number;
}

/** Spoken counting words, one per supported target count. */
const SPOKEN_COUNT_KEYS: readonly UiStringKey[] = [
  'number1',
  'number2',
  'number3',
  'number4',
  'number5'
];

function normalizeRandom(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(Math.max(value, 0), 0.999999);
}

/** Non-finite bounds fall back to `fallback`; everything else lands in 2..5. */
function clampCount(value: number, fallback: number): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(Math.max(Math.trunc(value), MIN_TARGET_COUNT), MAX_TARGET_COUNT);
}

/**
 * Clamps a requested inclusive range into the supported counts.
 *
 * A reversed range is swapped and non-finite bounds fall back to the default
 * bounds, so every input produces a usable range instead of throwing.
 */
export function normalizeCountRange(min: number, max: number): CountRange {
  const low = clampCount(min, MIN_TARGET_COUNT);
  const high = clampCount(max, MAX_TARGET_COUNT);
  return low <= high ? { min: low, max: high } : { min: high, max: low };
}

/**
 * Builds one counting round.
 *
 * The target is drawn uniformly from the requested inclusive range and is fully
 * determined by the supplied random source, which keeps it testable.
 */
export function createCountingRound(
  min: number = MIN_TARGET_COUNT,
  max: number = MAX_TARGET_COUNT,
  random: RandomSource = defaultRandom
): CountingRound {
  const range = normalizeCountRange(min, max);
  const span = range.max - range.min + 1;
  const index = Math.min(Math.floor(normalizeRandom(random()) * span), span - 1);
  return { targetCount: range.min + index };
}

/** Spoken word for a count, or `null` when the count has no localized word. */
export function spokenCountKey(count: number): UiStringKey | null {
  if (!Number.isFinite(count)) {
    return null;
  }
  return SPOKEN_COUNT_KEYS[Math.trunc(count) - 1] ?? null;
}

/** The round is over as soon as every requested fish has been placed. */
export function isRoundComplete(round: CountingRound, placed: number): boolean {
  return Number.isFinite(placed) && placed >= round.targetCount;
}

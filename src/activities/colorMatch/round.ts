import { defaultRandom, shuffle, type RandomSource } from '../../game/random';

export interface ColorRound {
  targetColorId: string;
  choiceIds: string[];
}

function normalizeRandom(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(Math.max(value, 0), 0.999999);
}

function pickIndex(length: number, random: RandomSource): number {
  return Math.min(Math.floor(normalizeRandom(random()) * length), length - 1);
}

/**
 * Builds one colour-matching round.
 *
 * The target is always among the choices and at least one choice always shows a
 * different colour, so the round is never a set of identical fish. Colours may
 * still repeat, so a round can legitimately show two red fish: every visible fish
 * of the target colour is a correct answer. The result is fully determined by the
 * supplied random source, which keeps it testable.
 */
export function createColorRound(
  colorIds: readonly string[],
  choiceCount: number,
  random: RandomSource = defaultRandom
): ColorRound | null {
  const unique = [...new Set(colorIds.filter((id) => typeof id === 'string' && id.length > 0))];
  if (unique.length < 2) {
    return null;
  }

  const count = Math.max(2, Math.floor(Number.isFinite(choiceCount) ? choiceCount : 2));

  const targetColorId = unique[pickIndex(unique.length, random)];
  if (!targetColorId) {
    return null;
  }

  const choiceIds: string[] = [targetColorId];

  // Always offer at least one contrasting colour, so a round can never present a
  // screen of identical fish where every tap counts as correct.
  const contrasting = unique.filter((id) => id !== targetColorId);
  const firstContrast = contrasting[pickIndex(contrasting.length, random)];
  if (firstContrast) {
    choiceIds.push(firstContrast);
  }

  while (choiceIds.length < count) {
    const colorId = unique[pickIndex(unique.length, random)];
    if (!colorId) {
      return null;
    }
    choiceIds.push(colorId);
  }

  return { targetColorId, choiceIds: shuffle(choiceIds, random) };
}

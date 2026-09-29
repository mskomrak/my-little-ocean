import { defaultRandom, pickSome, type RandomSource } from '../../game/random';

export interface FindAnimalRound {
  targetId: string;
  choiceIds: string[];
}

function normalizeRandom(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(Math.max(value, 0), 0.999999);
}

/**
 * Builds one "find an animal" round.
 *
 * The target is always one of the choices, choices are unique and the result is
 * fully determined by the supplied random source, which keeps it testable.
 */
export function createRound(
  animalIds: readonly string[],
  choiceCount: number,
  random: RandomSource = defaultRandom
): FindAnimalRound | null {
  const unique = [...new Set(animalIds.filter((id) => typeof id === 'string' && id.length > 0))];
  if (unique.length < 2) {
    return null;
  }

  const count = Math.min(Math.max(2, Math.floor(choiceCount)), unique.length);
  const choices = pickSome(unique, count, random);
  if (choices.length < 2) {
    return null;
  }

  const targetIndex = Math.min(
    Math.floor(normalizeRandom(random()) * choices.length),
    choices.length - 1
  );
  const targetId = choices[targetIndex] ?? choices[0];
  if (!targetId) {
    return null;
  }

  return { targetId, choiceIds: choices };
}

export function isCorrectChoice(round: FindAnimalRound, chosenId: string): boolean {
  return round.targetId === chosenId;
}

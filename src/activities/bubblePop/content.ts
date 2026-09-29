import { defaultRandom, type RandomSource } from '../../game/random';

export type BubbleObject = 'shell' | 'starfish';

export type BubbleReveal =
  { kind: 'empty' } | { kind: 'animal'; id: string } | { kind: 'object'; object: BubbleObject };

export interface BubbleRevealOptions {
  animalIds: readonly string[];
  random?: RandomSource;
  /** Probability of revealing an animal. */
  animalChance?: number;
  /** Probability of revealing a simple object. */
  objectChance?: number;
}

const OBJECTS: readonly BubbleObject[] = ['shell', 'starfish'];

function normalizeRandom(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(Math.max(value, 0), 0.999999);
}

/**
 * Picks what a bubble contains.
 *
 * Most bubbles are empty so popping stays calm and repetitive; a minority reveal
 * a registered animal or a simple object.
 */
export function pickBubbleReveal(options: BubbleRevealOptions): BubbleReveal {
  const { animalIds, random = defaultRandom, animalChance = 0.4, objectChance = 0.15 } = options;
  const roll = normalizeRandom(random());

  if (animalIds.length > 0 && roll < animalChance) {
    const index = Math.min(
      Math.floor(normalizeRandom(random()) * animalIds.length),
      animalIds.length - 1
    );
    const id = animalIds[index] ?? animalIds[0];
    if (id) {
      return { kind: 'animal', id };
    }
  }

  if (roll < animalChance + objectChance) {
    const index = Math.min(
      Math.floor(normalizeRandom(random()) * OBJECTS.length),
      OBJECTS.length - 1
    );
    const object = OBJECTS[index] ?? OBJECTS[0];
    if (object) {
      return { kind: 'object', object };
    }
  }

  return { kind: 'empty' };
}

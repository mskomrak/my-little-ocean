import { localizedString, type LanguageCode } from '../localization';
import { ANIMAL_DEFINITION_LIST } from './definitions';
import type { AnimalDefinition, AnimalId } from './types';

/**
 * Read-only animal registry. Content is defined once and consumed by the reef,
 * the collection screen and activities.
 */
export const ANIMALS: readonly AnimalDefinition[] = ANIMAL_DEFINITION_LIST;

export const ANIMAL_COUNT = ANIMALS.length;

const BY_ID: ReadonlyMap<string, AnimalDefinition> = new Map(
  ANIMALS.map((animal) => [animal.id, animal])
);

export function getAnimal(id: string): AnimalDefinition | undefined {
  return BY_ID.get(id);
}

export function isAnimalId(id: string): id is AnimalId {
  return BY_ID.has(id);
}

export function animalIds(): AnimalId[] {
  return ANIMALS.map((animal) => animal.id);
}

/** Keep registry order while ignoring unknown/stale ids from persisted data. */
export function animalsForIds(ids: readonly string[]): AnimalDefinition[] {
  const wanted = new Set(ids);
  return ANIMALS.filter((animal) => wanted.has(animal.id));
}

export function getAnimalName(animal: AnimalDefinition, language: LanguageCode): string {
  return localizedString(animal.name, language);
}

/** Spoken name, preferring an explicit voice clip label when one exists. */
export function getAnimalVoiceText(animal: AnimalDefinition, language: LanguageCode): string {
  return animal.voice?.[language] ?? getAnimalName(animal, language);
}

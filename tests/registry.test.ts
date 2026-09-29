import { describe, expect, it } from 'vitest';
import {
  ANIMALS,
  ANIMAL_COUNT,
  animalIds,
  animalsForIds,
  getAnimal,
  getAnimalName,
  getAnimalVoiceText,
  isAnimalId
} from '../src/animals/registry';
import { ANIMAL_IDS } from '../src/animals/types';
import { ANIMAL_ART } from '../src/art/artData';

describe('animal registry', () => {
  it('exposes the six animals with unique ids', () => {
    expect(ANIMAL_COUNT).toBe(6);
    expect(animalIds()).toEqual([...ANIMAL_IDS]);

    const ids = new Set(ANIMALS.map((animal) => animal.id));
    expect(ids.size).toBe(ANIMALS.length);
  });

  it('has a localized name for every animal', () => {
    for (const animal of ANIMALS) {
      expect(animal.name.en.length).toBeGreaterThan(0);
      expect(animal.name.hr?.length ?? 0).toBeGreaterThan(0);
      expect(getAnimalName(animal, 'en')).toBe(animal.name.en);
      expect(getAnimalName(animal, 'hr')).toBe(animal.name.hr);
      expect(getAnimalVoiceText(animal, 'en').length).toBeGreaterThan(0);
    }
  });

  it('has placeholder art and a valid scale for every animal', () => {
    for (const animal of ANIMALS) {
      expect(ANIMAL_ART[animal.id].length).toBeGreaterThan(0);
      expect(animal.displayScale).toBeGreaterThan(0);
      expect(animal.hitRadiusFactor).toBeGreaterThan(0.5);
      expect(animal.discovery.enabled).toBe(true);
      expect(animal.spriteKey).toBe(`animal-${animal.id}`);
    }
  });

  it('returns ids unchanged for unknown values', () => {
    expect(isAnimalId('octopus')).toBe(true);
    expect(isAnimalId('unicorn')).toBe(false);
    expect(getAnimal('unicorn')).toBeUndefined();
    expect(getAnimal('octopus')?.id).toBe('octopus');
  });

  it('filters and orders ids by registry order', () => {
    expect(animalsForIds(['turtle', 'unicorn', 'clownfish']).map((a) => a.id)).toEqual([
      'clownfish',
      'turtle'
    ]);
  });
});

import { animalSpriteKey } from '../art/keys';
import { ANIMAL_IDS, type AnimalDefinition, type AnimalId } from './types';

/**
 * MVP animal set.
 *
 * Every animal is described as data: the same idle motion and reaction code
 * drives all of them, and differences come from these numbers. Adding animal #30
 * means adding a definition here (plus its placeholder art), not changing
 * gameplay systems.
 */
export const ANIMAL_DEFINITIONS: Record<AnimalId, AnimalDefinition> = {
  clownfish: {
    id: 'clownfish',
    name: { en: 'Clownfish', hr: 'Riba klaun' },
    spriteKey: animalSpriteKey('clownfish'),
    displayScale: 0.5,
    hitRadiusFactor: 0.64,
    idle: {
      bobAmplitude: 12,
      bobPeriodMs: 2200,
      swayAmplitude: 22,
      swayPeriodMs: 3400,
      pulseAmplitude: 0,
      pulsePeriodMs: 2000,
      driftX: 90,
      driftY: 40,
      driftPeriodMs: 9000
    },
    reaction: {
      durationMs: 520,
      scaleTo: 1.18,
      rotateDeg: 24,
      offsetX: -34,
      offsetY: -14,
      bubbles: 3,
      sparkles: 2
    },
    discovery: { enabled: true }
  },

  octopus: {
    id: 'octopus',
    name: { en: 'Octopus', hr: 'Hobotnica' },
    spriteKey: animalSpriteKey('octopus'),
    displayScale: 0.62,
    hitRadiusFactor: 0.66,
    idle: {
      bobAmplitude: 16,
      bobPeriodMs: 3000,
      swayAmplitude: 14,
      swayPeriodMs: 4200,
      pulseAmplitude: 0.045,
      pulsePeriodMs: 2600,
      driftX: 70,
      driftY: 60,
      driftPeriodMs: 12000
    },
    reaction: {
      durationMs: 650,
      scaleTo: 1.16,
      rotateDeg: 0,
      offsetX: 0,
      offsetY: -46,
      bubbles: 6,
      sparkles: 2
    },
    discovery: { enabled: true }
  },

  crab: {
    id: 'crab',
    name: { en: 'Crab', hr: 'Rak' },
    spriteKey: animalSpriteKey('crab'),
    displayScale: 0.56,
    hitRadiusFactor: 0.62,
    idle: {
      bobAmplitude: 4,
      bobPeriodMs: 1400,
      swayAmplitude: 10,
      swayPeriodMs: 1100,
      pulseAmplitude: 0,
      pulsePeriodMs: 2000,
      driftX: 140,
      driftY: 0,
      driftPeriodMs: 7000
    },
    reaction: {
      durationMs: 460,
      scaleTo: 1.14,
      rotateDeg: 26,
      offsetX: 0,
      offsetY: -38,
      bubbles: 2,
      sparkles: 3
    },
    discovery: { enabled: true }
  },

  turtle: {
    id: 'turtle',
    name: { en: 'Turtle', hr: 'Kornjača' },
    spriteKey: animalSpriteKey('turtle'),
    displayScale: 0.66,
    hitRadiusFactor: 0.66,
    idle: {
      bobAmplitude: 20,
      bobPeriodMs: 4200,
      swayAmplitude: 18,
      swayPeriodMs: 5200,
      pulseAmplitude: 0.02,
      pulsePeriodMs: 3600,
      driftX: 120,
      driftY: 70,
      driftPeriodMs: 16000
    },
    reaction: {
      durationMs: 820,
      scaleTo: 1.12,
      rotateDeg: 18,
      offsetX: 0,
      offsetY: -30,
      bubbles: 3,
      sparkles: 2
    },
    discovery: { enabled: true }
  },

  pufferfish: {
    id: 'pufferfish',
    name: { en: 'Pufferfish', hr: 'Riba napuhača' },
    spriteKey: animalSpriteKey('pufferfish'),
    displayScale: 0.58,
    hitRadiusFactor: 0.68,
    idle: {
      bobAmplitude: 14,
      bobPeriodMs: 2600,
      swayAmplitude: 12,
      swayPeriodMs: 3100,
      pulseAmplitude: 0.07,
      pulsePeriodMs: 1900,
      driftX: 80,
      driftY: 50,
      driftPeriodMs: 11000
    },
    reaction: {
      durationMs: 720,
      scaleTo: 1.42,
      rotateDeg: 0,
      offsetX: -18,
      offsetY: -18,
      bubbles: 5,
      sparkles: 3
    },
    discovery: { enabled: true }
  },

  bluetang: {
    id: 'bluetang',
    name: { en: 'Blue tang', hr: 'Plavi kirurg' },
    spriteKey: animalSpriteKey('bluetang'),
    displayScale: 0.54,
    hitRadiusFactor: 0.66,
    idle: {
      bobAmplitude: 14,
      bobPeriodMs: 2400,
      swayAmplitude: 20,
      swayPeriodMs: 3200,
      pulseAmplitude: 0,
      pulsePeriodMs: 2000,
      driftX: 110,
      driftY: 45,
      driftPeriodMs: 9500
    },
    reaction: {
      durationMs: 560,
      scaleTo: 1.16,
      rotateDeg: 20,
      offsetX: -30,
      offsetY: -16,
      bubbles: 3,
      sparkles: 2
    },
    discovery: { enabled: true }
  }
};

export const ANIMAL_DEFINITION_LIST: readonly AnimalDefinition[] = ANIMAL_IDS.map(
  (id) => ANIMAL_DEFINITIONS[id]
);

import type { ArtPart } from '../art/partTypes';
import type { LanguageCode, LocalizedString } from '../localization';

export const ANIMAL_IDS = [
  'clownfish',
  'octopus',
  'crab',
  'turtle',
  'pufferfish',
  'bluetang'
] as const;

export type AnimalId = (typeof ANIMAL_IDS)[number];

/**
 * Ambient motion applied while an animal is idle. Every value is plain data, so
 * a new animal with an existing "shape" of behaviour needs no new code.
 */
export interface IdleMotion {
  /** Vertical sine amplitude in pixels. */
  bobAmplitude: number;
  bobPeriodMs: number;
  /** Horizontal sine amplitude in pixels. */
  swayAmplitude: number;
  swayPeriodMs: number;
  /** Scale delta for a breathing/pulsing effect (0 disables it). */
  pulseAmplitude: number;
  pulsePeriodMs: number;
  /** Slow wander radius in pixels around the spawn anchor. */
  driftX: number;
  driftY: number;
  driftPeriodMs: number;
}

/**
 * One-shot playful reaction played when the child touches the animal.
 * Repeated touches restart the reaction cleanly instead of stacking tweens.
 */
export interface InteractionReaction {
  durationMs: number;
  scaleTo: number;
  rotateDeg: number;
  offsetX: number;
  offsetY: number;
  bubbles: number;
  sparkles: number;
}

export interface AnimalDefinition {
  id: AnimalId;
  name: LocalizedString;
  /** Texture key used for the on-screen sprite. */
  spriteKey: string;
  /** Transform applied to the generated texture. */
  displayScale: number;
  /** Touch radius multiplier applied to half of the displayed texture. */
  hitRadiusFactor: number;
  idle: IdleMotion;
  reaction: InteractionReaction;
  /** Optional spoken-name override; the localized name is used by default. */
  voice?: Partial<Record<LanguageCode, string>>;
  discovery: {
    enabled: boolean;
  };
}

export interface AnimalArt {
  parts: ArtPart[];
  width: number;
  height: number;
}

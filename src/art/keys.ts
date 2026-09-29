import type { AnimalId } from '../animals/types';

/**
 * Texture keys created at boot. Final art can be loaded from files later using
 * the same keys, so nothing that references visuals needs to change.
 */
export const TextureKeys = {
  playerFish: 'player-fish',
  bubble: 'bubble',
  sparkle: 'sparkle',
  shell: 'shell',
  starfish: 'starfish',
  seaweed: 'seaweed',
  coral: 'coral',
  iconBack: 'icon-back',
  iconAnimals: 'icon-animals',
  iconBubbles: 'icon-bubbles',
  iconFind: 'icon-find',
  iconColor: 'icon-color',
  iconCount: 'icon-count',
  iconSoundOn: 'icon-sound-on',
  iconSoundOff: 'icon-sound-off'
} as const;

export type TextureKey = (typeof TextureKeys)[keyof typeof TextureKeys];

export function animalSpriteKey(id: AnimalId): string {
  return `animal-${id}`;
}

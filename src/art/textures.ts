import type Phaser from 'phaser';
import { ANIMAL_IDS } from '../animals/types';
import {
  ANIMAL_ART,
  BUBBLE_ART,
  COLOR_FISH_ART,
  CORAL_ART,
  ICON_ART,
  OBJECT_ART,
  PLAYER_FISH_ART,
  SEAWEED_ART,
  SPARKLE_ART
} from './artData';
import { COLOR_IDS, colorFishKey } from './colors';
import { animalSpriteKey, TextureKeys } from './keys';
import { createTextureFromArt, type TextureSpec } from './parts';

/**
 * All textures are generated at boot from declarative art, which keeps the game
 * offline-friendly and free of binary placeholder assets. Loading real art later
 * only requires replacing this list with file-based loading under the same keys.
 */
export const ANIMAL_ART_BOX = 256;

export const TEXTURE_SPECS: readonly TextureSpec[] = [
  {
    key: TextureKeys.playerFish,
    width: ANIMAL_ART_BOX,
    height: ANIMAL_ART_BOX,
    parts: PLAYER_FISH_ART
  },
  ...ANIMAL_IDS.map((id) => ({
    key: animalSpriteKey(id),
    width: ANIMAL_ART_BOX,
    height: ANIMAL_ART_BOX,
    parts: ANIMAL_ART[id]
  })),
  ...COLOR_IDS.map((id) => ({
    key: colorFishKey(id),
    width: ANIMAL_ART_BOX,
    height: ANIMAL_ART_BOX,
    parts: COLOR_FISH_ART[id]
  })),
  { key: TextureKeys.bubble, width: 96, height: 96, parts: BUBBLE_ART },
  { key: TextureKeys.sparkle, width: 64, height: 64, parts: SPARKLE_ART },
  { key: TextureKeys.shell, width: 128, height: 128, parts: OBJECT_ART.shell },
  { key: TextureKeys.starfish, width: 128, height: 128, parts: OBJECT_ART.starfish },
  { key: TextureKeys.seaweed, width: 128, height: 256, parts: SEAWEED_ART },
  { key: TextureKeys.coral, width: 192, height: 192, parts: CORAL_ART },
  { key: TextureKeys.iconBack, width: 96, height: 96, parts: ICON_ART.back },
  { key: TextureKeys.iconAnimals, width: 96, height: 96, parts: ICON_ART.animals },
  { key: TextureKeys.iconBubbles, width: 96, height: 96, parts: ICON_ART.bubbles },
  { key: TextureKeys.iconFind, width: 96, height: 96, parts: ICON_ART.find },
  { key: TextureKeys.iconColor, width: 96, height: 96, parts: ICON_ART.color },
  { key: TextureKeys.iconCount, width: 96, height: 96, parts: ICON_ART.count },
  { key: TextureKeys.iconSoundOn, width: 96, height: 96, parts: ICON_ART.soundOn },
  { key: TextureKeys.iconSoundOff, width: 96, height: 96, parts: ICON_ART.soundOff }
];

export function createAllTextures(scene: Phaser.Scene): void {
  for (const spec of TEXTURE_SPECS) {
    createTextureFromArt(scene, spec);
  }
}

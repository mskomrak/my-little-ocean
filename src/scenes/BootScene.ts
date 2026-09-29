import Phaser from 'phaser';
import { createAllTextures } from '../art/textures';
import { SceneKeys } from './keys';

/**
 * Generates placeholder textures once, then hands control to the reef.
 *
 * Nothing is downloaded, so first launch works offline immediately.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SceneKeys.boot);
  }

  create(): void {
    createAllTextures(this);
    this.scene.start(SceneKeys.reef);
  }
}

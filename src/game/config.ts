import Phaser from 'phaser';
import { BubblePopScene } from '../scenes/BubblePopScene';
import { BootScene } from '../scenes/BootScene';
import { CollectionScene } from '../scenes/CollectionScene';
import { ColorMatchScene } from '../scenes/ColorMatchScene';
import { CountingScene } from '../scenes/CountingScene';
import { FindAnimalScene } from '../scenes/FindAnimalScene';
import { ReefScene } from '../scenes/ReefScene';
import { SettingsScene } from '../scenes/SettingsScene';

/**
 * Phaser game configuration.
 *
 * RESIZE scaling keeps the canvas full-bleed in landscape on any iPad/iPhone
 * while safe-area insets are applied to the HUD inside each scene. Phaser's own
 * audio manager is disabled because audio is generated with Web Audio instead.
 */
export function createGameConfig(): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent: 'game-root',
    backgroundColor: '#08243a',
    disableContextMenu: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
      width: '100%',
      height: '100%'
    },
    render: {
      antialias: true,
      pixelArt: false,
      roundPixels: false,
      powerPreference: 'high-performance'
    },
    input: {
      activePointers: 2,
      touch: { capture: true }
    },
    audio: {
      noAudio: true
    },
    scene: [
      BootScene,
      ReefScene,
      CollectionScene,
      BubblePopScene,
      FindAnimalScene,
      ColorMatchScene,
      CountingScene,
      SettingsScene
    ]
  };
}

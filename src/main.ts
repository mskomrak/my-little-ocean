import Phaser from 'phaser';
import { createGameConfig } from './game/config';
import { audio } from './game/context';

const game = new Phaser.Game(createGameConfig());

audio.bindLifecycle();

/**
 * iOS/Safari only allow audio to start from a user gesture, so the first
 * interaction anywhere unlocks the audio context. The listeners remove
 * themselves as soon as that has happened.
 */
function unlockAudio(): void {
  audio.unlock();
  if (!audio.isUnlocked) {
    return;
  }
  window.removeEventListener('pointerdown', unlockAudio);
  window.removeEventListener('touchstart', unlockAudio);
  window.removeEventListener('keydown', unlockAudio);
}

window.addEventListener('pointerdown', unlockAudio, { passive: true });
window.addEventListener('touchstart', unlockAudio, { passive: true });
window.addEventListener('keydown', unlockAudio);

if (import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).__myLittleOcean = game;
}

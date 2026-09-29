import Phaser from 'phaser';
import { TextureKeys } from '../art/keys';
import { Depth } from '../game/depth';

export interface BurstOptions {
  depth?: number;
  tint?: number;
  spread?: number;
  duration?: number;
}

/**
 * Lightweight feedback effects built from pooled-free short-lived images.
 * Counts stay small, which is enough for a toddler playground and cheap on
 * older iPads/iPhones.
 */
export function burstSparkles(
  scene: Phaser.Scene,
  x: number,
  y: number,
  count: number,
  options: BurstOptions = {}
): void {
  const { depth = Depth.effects, tint = 0xffffff, spread = 90, duration = 520 } = options;

  for (let i = 0; i < count; i += 1) {
    const angle = (i / Math.max(count, 1)) * Math.PI * 2 + Math.random() * 0.6;
    const distance = spread * (0.5 + Math.random() * 0.6);
    const sparkle = scene.add
      .image(x, y, TextureKeys.sparkle)
      .setDepth(depth)
      .setTint(tint)
      .setScale(0.45 + Math.random() * 0.35)
      .setAlpha(0.95);

    scene.tweens.add({
      targets: sparkle,
      x: x + Math.cos(angle) * distance,
      y: y + Math.sin(angle) * distance,
      scale: 0.05,
      alpha: 0,
      duration: duration + Math.random() * 220,
      ease: 'Cubic.easeOut',
      onComplete: () => sparkle.destroy()
    });
  }
}

export function burstBubbles(
  scene: Phaser.Scene,
  x: number,
  y: number,
  count: number,
  options: BurstOptions = {}
): void {
  const { depth = Depth.effects, spread = 46, duration = 900 } = options;

  for (let i = 0; i < count; i += 1) {
    const drift = (Math.random() - 0.5) * spread * 2;
    const rise = 70 + Math.random() * 120;
    const bubble = scene.add
      .image(
        x + (Math.random() - 0.5) * spread,
        y + (Math.random() - 0.5) * spread,
        TextureKeys.bubble
      )
      .setDepth(depth)
      .setScale(0.22 + Math.random() * 0.35)
      .setAlpha(0.9);

    scene.tweens.add({
      targets: bubble,
      x: bubble.x + drift,
      y: bubble.y - rise,
      alpha: 0,
      scale: bubble.scale * 1.25,
      duration: duration + Math.random() * 500,
      ease: 'Sine.easeOut',
      onComplete: () => bubble.destroy()
    });
  }
}

/** Expanding ring used for bubble pops and touch acknowledgements. */
export function popRing(
  scene: Phaser.Scene,
  x: number,
  y: number,
  radius: number,
  options: BurstOptions = {}
): void {
  const { depth = Depth.effects, tint = 0xffffff, duration = 420 } = options;

  const ring = scene.add
    .circle(x, y, radius)
    .setDepth(depth)
    .setStrokeStyle(Math.max(2, radius * 0.12), tint, 0.9)
    .setFillStyle(tint, 0.12);

  scene.tweens.add({
    targets: ring,
    scale: 1.8,
    alpha: 0,
    duration,
    ease: 'Cubic.easeOut',
    onComplete: () => ring.destroy()
  });
}

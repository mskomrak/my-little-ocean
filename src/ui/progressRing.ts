import type Phaser from 'phaser';

export interface ProgressRingOptions {
  radius: number;
  /** 0..1; the ring is only drawn once progress is above zero. */
  progress: number;
  color?: number;
  /** Faintness of the unfilled track. */
  trackAlpha?: number;
  lineWidth?: number;
}

/**
 * Draws a quiet, slowly filling ring.
 *
 * Used by the parent-gate corner feedback and by hold-to-confirm buttons, so
 * "progress you can see" has exactly one implementation.
 */
export function drawProgressRing(
  graphics: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  options: ProgressRingOptions
): void {
  const { radius, progress, color = 0xeaf7ff, trackAlpha = 0.22 } = options;
  const lineWidth = options.lineWidth ?? Math.max(3, radius * 0.16);
  const clamped = Math.min(Math.max(progress, 0), 1);

  graphics.clear();
  graphics.lineStyle(lineWidth, color, trackAlpha);
  graphics.strokeCircle(x, y, radius);

  if (clamped <= 0) {
    return;
  }

  graphics.lineStyle(lineWidth, color, 0.92);
  graphics.beginPath();
  graphics.arc(x, y, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamped, false);
  graphics.strokePath();
}

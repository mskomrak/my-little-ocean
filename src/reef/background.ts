import type Phaser from 'phaser';

export interface OceanBackgroundOptions {
  sand?: boolean;
}

/**
 * Shared underwater backdrop used by every scene. Drawn with graphics so it can
 * be regenerated at any viewport size without loading background textures.
 */
export function drawOceanBackground(
  graphics: Phaser.GameObjects.Graphics,
  width: number,
  height: number,
  options: OceanBackgroundOptions = {}
): void {
  const { sand = true } = options;

  graphics.clear();

  graphics.fillGradientStyle(0x11618c, 0x0f5478, 0x05192a, 0x04121f, 1);
  graphics.fillRect(0, 0, width, height);

  graphics.fillStyle(0x4aa8d8, 0.22);
  graphics.fillEllipse(width * 0.5, -height * 0.2, width * 1.3, height * 0.75);

  graphics.fillStyle(0x0a4361, 0.8);
  for (let i = 0; i < 5; i += 1) {
    const cx = width * (0.08 + i * 0.21);
    graphics.fillEllipse(cx, height * 0.88, width * 0.24, height * 0.34);
  }

  graphics.fillStyle(0x08374f, 0.55);
  graphics.fillEllipse(width * 0.72, height * 0.92, width * 0.4, height * 0.28);

  if (sand) {
    graphics.fillStyle(0xe6cf9f, 0.95);
    graphics.fillEllipse(width * 0.5, height * 1.3, width * 1.75, height * 0.95);
    graphics.fillStyle(0xf6e6bf, 0.75);
    graphics.fillEllipse(width * 0.5, height * 1.38, width * 1.25, height * 0.7);
  }
}

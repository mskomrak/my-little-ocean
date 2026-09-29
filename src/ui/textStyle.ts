import type Phaser from 'phaser';

/**
 * Rounded, friendly system font stack. No web fonts are loaded so the game
 * stays fully offline and works immediately on first launch.
 */
export const FONT_FAMILY =
  '"SF Pro Rounded", ui-rounded, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export interface LabelOptions {
  size: number;
  color?: string;
  strokeColor?: string;
  strokeWidth?: number;
  align?: 'left' | 'center' | 'right';
}

/** Chunky, high-contrast label style that stays legible over water. */
export function labelStyle(options: LabelOptions): Phaser.Types.GameObjects.Text.TextStyle {
  const { size, color = '#f2fbff', strokeColor = '#08283d' } = options;
  return {
    fontFamily: FONT_FAMILY,
    fontSize: `${Math.round(size)}px`,
    color,
    fontStyle: 'bold',
    align: options.align ?? 'center',
    stroke: strokeColor,
    strokeThickness: options.strokeWidth ?? Math.max(3, Math.round(size * 0.16))
  };
}

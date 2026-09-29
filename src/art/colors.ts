/**
 * The colours used by the Color Match activity.
 *
 * The palette lives in one place so the generated fish art, the round rules and
 * the prompt labels all agree on the same four colours.
 */
export const COLOR_IDS = ['red', 'blue', 'yellow', 'green'] as const;

export type ColorId = (typeof COLOR_IDS)[number];

/** Body and fin colour per colour id. */
export const COLORS: Record<ColorId, { body: number; fin: number }> = {
  red: { body: 0xe8453c, fin: 0xff7b6e },
  blue: { body: 0x2f7fe0, fin: 0x6fb4ff },
  yellow: { body: 0xf2c53d, fin: 0xffe08a },
  green: { body: 0x3fb56a, fin: 0x8ee0a8 }
};

export function isColorId(value: unknown): value is ColorId {
  return typeof value === 'string' && (COLOR_IDS as readonly string[]).includes(value);
}

/** Texture key for one colour's fish, mirroring `animalSpriteKey`. */
export function colorFishKey(id: ColorId): string {
  return `color-fish-${id}`;
}

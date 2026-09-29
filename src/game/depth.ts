/** Render order used across scenes to keep the layered underwater look. */
export const Depth = {
  background: 0,
  distantReef: 5,
  lightShafts: 8,
  distantFish: 10,
  reef: 15,
  creatures: 20,
  player: 30,
  effects: 40,
  foreground: 50,
  hud: 60,
  overlay: 70
} as const;

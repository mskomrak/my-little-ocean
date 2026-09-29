export const SceneKeys = {
  boot: 'Boot',
  reef: 'Reef',
  collection: 'Collection',
  bubblePop: 'BubblePop',
  findAnimal: 'FindAnimal',
  colorMatch: 'ColorMatch',
  counting: 'Counting',
  settings: 'Settings'
} as const;

export type SceneKey = (typeof SceneKeys)[keyof typeof SceneKeys];

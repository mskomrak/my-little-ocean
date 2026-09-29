import type { AnimalId } from '../animals/types';
import { COLORS, type ColorId } from './colors';
import type { ArtPart, ArtStroke } from './partTypes';

const TAU = Math.PI * 2;

/**
 * Placeholder art definitions.
 *
 * Coordinates are expressed in a fixed square "art box" per texture (see
 * `textures.ts` for the box size). Early art is intentionally simple: rounded
 * silhouettes, friendly faces and clear colours matter more than detail.
 */

function capsule(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: number,
  width: number,
  alpha?: number
): ArtPart {
  return { shape: 'line', x1, y1, x2, y2, color, width, alpha };
}

function triangle(
  points: ReadonlyArray<readonly [number, number]>,
  color: number,
  alpha?: number
): ArtPart {
  return { shape: 'polygon', points, color, alpha };
}

function starPolygon(cx: number, cy: number, outer: number, inner: number, tips = 5): ArtPart {
  const points: Array<[number, number]> = [];
  for (let i = 0; i < tips * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / tips;
    points.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]);
  }
  return { shape: 'polygon', points, color: 0xffa552, stroke: { color: 0xe07b2a, width: 4 } };
}

function pufferSpikes(): ArtPart[] {
  const parts: ArtPart[] = [];
  const count = 16;
  const cx = 128;
  const cy = 132;
  const base = 78;
  const tip = 104;
  const half = 11;

  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * TAU;
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle);
    const perpX = -dirY;
    const perpY = dirX;
    parts.push({
      shape: 'polygon',
      color: 0xd9a52c,
      points: [
        [cx + dirX * base + perpX * half, cy + dirY * base + perpY * half],
        [cx + dirX * base - perpX * half, cy + dirY * base - perpY * half],
        [cx + dirX * tip, cy + dirY * tip]
      ]
    });
  }

  return parts;
}

const PLAYER_FISH: ArtPart[] = [
  {
    shape: 'polygon',
    points: [
      [102, 128],
      [22, 74],
      [22, 182]
    ],
    color: 0x2aa6c9,
    stroke: { color: 0x16607d, width: 5 }
  },
  {
    shape: 'polygon',
    points: [
      [104, 88],
      [178, 74],
      [150, 32]
    ],
    color: 0x2aa6c9,
    stroke: { color: 0x16607d, width: 5 }
  },
  {
    shape: 'ellipse',
    x: 142,
    y: 128,
    width: 176,
    height: 112,
    color: 0x4fc3f7,
    stroke: { color: 0x16607d, width: 5 }
  },
  { shape: 'ellipse', x: 124, y: 100, width: 84, height: 38, color: 0xbfeaff, alpha: 0.55 },
  { shape: 'ellipse', x: 152, y: 156, width: 118, height: 52, color: 0xd6f2ff, alpha: 0.7 },
  { shape: 'ellipse', x: 150, y: 152, width: 56, height: 28, color: 0x2aa6c9, angle: -18 },
  { shape: 'circle', x: 194, y: 112, radius: 19, color: 0xffffff },
  { shape: 'circle', x: 199, y: 112, radius: 9.5, color: 0x102a3a },
  { shape: 'circle', x: 203, y: 105, radius: 3.6, color: 0xffffff },
  { shape: 'ellipse', x: 214, y: 138, width: 18, height: 11, color: 0x14607a }
];

/**
 * One fish drawn in a single body/fin colour pair.
 *
 * Every part is derived from the palette entries, so the four colour fish are
 * geometrically identical and differ only in colour: the activity stays about
 * colour, and the fish silhouette alone still reads as a fish.
 */
function colorFishParts(body: number, fin: number): ArtPart[] {
  const stroke: ArtStroke = { color: 0x123447, width: 5 };

  return [
    {
      shape: 'polygon',
      points: [
        [102, 128],
        [22, 74],
        [22, 182]
      ],
      color: fin,
      stroke
    },
    {
      shape: 'polygon',
      points: [
        [104, 88],
        [178, 74],
        [150, 32]
      ],
      color: fin,
      stroke
    },
    {
      shape: 'polygon',
      points: [
        [148, 180],
        [198, 174],
        [168, 216]
      ],
      color: fin,
      stroke
    },
    { shape: 'ellipse', x: 142, y: 128, width: 176, height: 112, color: body, stroke },
    // Highlights stay white so they read the same over every body colour.
    { shape: 'ellipse', x: 124, y: 100, width: 84, height: 38, color: 0xffffff, alpha: 0.22 },
    { shape: 'ellipse', x: 152, y: 156, width: 118, height: 52, color: 0xffffff, alpha: 0.24 },
    { shape: 'ellipse', x: 150, y: 152, width: 56, height: 28, color: fin, angle: -18 },
    { shape: 'circle', x: 194, y: 112, radius: 19, color: 0xffffff },
    { shape: 'circle', x: 199, y: 112, radius: 9.5, color: 0x102a3a },
    { shape: 'circle', x: 203, y: 105, radius: 3.6, color: 0xffffff },
    { shape: 'ellipse', x: 214, y: 140, width: 18, height: 11, color: 0x123447 }
  ];
}

const CLOWNFISH: ArtPart[] = [
  {
    shape: 'polygon',
    points: [
      [100, 128],
      [20, 76],
      [20, 180]
    ],
    color: 0xef7a2a,
    stroke: { color: 0x8a3410, width: 5 }
  },
  {
    shape: 'polygon',
    points: [
      [110, 84],
      [188, 76],
      [156, 32]
    ],
    color: 0xef7a2a,
    stroke: { color: 0x8a3410, width: 5 }
  },
  {
    shape: 'polygon',
    points: [
      [146, 180],
      [194, 176],
      [166, 216]
    ],
    color: 0xef7a2a,
    stroke: { color: 0x8a3410, width: 5 }
  },
  {
    shape: 'ellipse',
    x: 142,
    y: 128,
    width: 180,
    height: 118,
    color: 0xf47b20,
    stroke: { color: 0x8a3410, width: 5 }
  },
  { shape: 'ellipse', x: 150, y: 158, width: 120, height: 50, color: 0xffe0c2, alpha: 0.85 },
  // Three white bars with dark margins: the classic friendly clownfish look.
  {
    shape: 'ellipse',
    x: 176,
    y: 128,
    width: 24,
    height: 96,
    color: 0xfff6ec,
    stroke: { color: 0x3a1c10, width: 3 }
  },
  {
    shape: 'ellipse',
    x: 138,
    y: 128,
    width: 26,
    height: 110,
    color: 0xfff6ec,
    stroke: { color: 0x3a1c10, width: 3 }
  },
  {
    shape: 'ellipse',
    x: 96,
    y: 128,
    width: 22,
    height: 88,
    color: 0xfff6ec,
    stroke: { color: 0x3a1c10, width: 3 }
  },
  { shape: 'ellipse', x: 150, y: 152, width: 50, height: 26, color: 0xffb072, angle: -18 },
  { shape: 'circle', x: 210, y: 110, radius: 19, color: 0xffffff },
  { shape: 'circle', x: 215, y: 110, radius: 9.5, color: 0x102a3a },
  { shape: 'circle', x: 219, y: 103, radius: 3.6, color: 0xffffff },
  { shape: 'ellipse', x: 228, y: 140, width: 16, height: 10, color: 0xb54a12 }
];

/**
 * Regal blue tang: the real species behind the blue fish everyone recognises.
 * Royal-blue body, dark palette marking and a yellow tail.
 */
const BLUE_TANG: ArtPart[] = [
  {
    shape: 'polygon',
    points: [
      [120, 128],
      [16, 58],
      [16, 198]
    ],
    color: 0xffd23f,
    stroke: { color: 0xc9930f, width: 5 }
  },
  { shape: 'ellipse', x: 104, y: 128, width: 52, height: 84, color: 0x111c3c },
  {
    shape: 'polygon',
    points: [
      [116, 80],
      [194, 70],
      [162, 30]
    ],
    color: 0x2f57d6,
    stroke: { color: 0x16308c, width: 5 }
  },
  {
    shape: 'ellipse',
    x: 142,
    y: 128,
    width: 184,
    height: 126,
    color: 0x2f57d6,
    stroke: { color: 0x16308c, width: 5 }
  },
  { shape: 'ellipse', x: 150, y: 160, width: 116, height: 50, color: 0x9ec2ff, alpha: 0.4 },
  // The dark "palette" marking sweeping from behind the eye to the tail base.
  { shape: 'ellipse', x: 156, y: 112, width: 118, height: 44, color: 0x0e1836, angle: -6 },
  { shape: 'ellipse', x: 180, y: 102, width: 62, height: 32, color: 0x0e1836, angle: 16 },
  { shape: 'ellipse', x: 108, y: 136, width: 50, height: 64, color: 0x0e1836, angle: -6 },
  { shape: 'ellipse', x: 156, y: 156, width: 50, height: 26, color: 0x2444b4, angle: -18 },
  { shape: 'circle', x: 206, y: 114, radius: 17, color: 0xffffff },
  { shape: 'circle', x: 210, y: 114, radius: 8.5, color: 0x08132c },
  { shape: 'circle', x: 214, y: 108, radius: 3.2, color: 0xffffff },
  { shape: 'ellipse', x: 226, y: 142, width: 15, height: 10, color: 0x1a2f7a }
];

/**
 * Red octopus: a deeper brick-red cousin of the reef's other creatures, with a
 * domed mantle, heavy brow and sucker-lined arms.
 */
const OCTOPUS: ArtPart[] = [
  // Back arms
  capsule(96, 152, 52, 232, 0xa8452f, 26),
  capsule(160, 152, 204, 232, 0xa8452f, 26),
  capsule(84, 140, 30, 200, 0xb44a30, 24),
  capsule(172, 140, 226, 200, 0xb44a30, 24),
  // Front arms
  capsule(128, 162, 128, 242, 0xc9553a, 30),
  capsule(108, 170, 96, 236, 0xd2603c, 26),
  capsule(150, 170, 164, 234, 0xd2603c, 26),
  // Suckers along the front arms
  { shape: 'circle', x: 128, y: 190, radius: 6, color: 0xf3b39a, alpha: 0.85 },
  { shape: 'circle', x: 128, y: 212, radius: 5.4, color: 0xf3b39a, alpha: 0.85 },
  { shape: 'circle', x: 128, y: 232, radius: 4.6, color: 0xf3b39a, alpha: 0.85 },
  { shape: 'circle', x: 101, y: 200, radius: 5, color: 0xf3b39a, alpha: 0.8 },
  { shape: 'circle', x: 158, y: 200, radius: 5, color: 0xf3b39a, alpha: 0.8 },
  {
    shape: 'ellipse',
    x: 128,
    y: 108,
    width: 174,
    height: 142,
    color: 0xc9553a,
    stroke: { color: 0x7f3322, width: 5 }
  },
  { shape: 'ellipse', x: 104, y: 74, width: 78, height: 46, color: 0xf0a98f, alpha: 0.5 },
  // Heavy brow ridge
  { shape: 'ellipse', x: 100, y: 88, width: 56, height: 20, color: 0xa8452f, angle: -13 },
  { shape: 'ellipse', x: 158, y: 88, width: 56, height: 20, color: 0xa8452f, angle: 13 },
  { shape: 'circle', x: 104, y: 106, radius: 23, color: 0xffffff },
  { shape: 'circle', x: 154, y: 106, radius: 23, color: 0xffffff },
  { shape: 'circle', x: 108, y: 109, radius: 11, color: 0x2a1410 },
  { shape: 'circle', x: 158, y: 109, radius: 11, color: 0x2a1410 },
  { shape: 'circle', x: 112, y: 102, radius: 4, color: 0xffffff },
  { shape: 'circle', x: 162, y: 102, radius: 4, color: 0xffffff },
  capsule(112, 150, 146, 150, 0x8f3a26, 6)
];

const CRAB: ArtPart[] = [
  capsule(74, 150, 28, 186, 0xd2452f, 15),
  capsule(76, 170, 32, 214, 0xd2452f, 15),
  capsule(80, 188, 46, 234, 0xd2452f, 15),
  capsule(182, 150, 228, 186, 0xd2452f, 15),
  capsule(180, 170, 224, 214, 0xd2452f, 15),
  capsule(176, 188, 210, 234, 0xd2452f, 15),
  capsule(78, 128, 40, 116, 0xe0553f, 20),
  capsule(178, 128, 216, 116, 0xe0553f, 20),
  {
    shape: 'circle',
    x: 32,
    y: 110,
    radius: 28,
    color: 0xf2624a,
    stroke: { color: 0xa83424, width: 4 }
  },
  {
    shape: 'circle',
    x: 224,
    y: 110,
    radius: 28,
    color: 0xf2624a,
    stroke: { color: 0xa83424, width: 4 }
  },
  triangle(
    [
      [22, 92],
      [52, 100],
      [30, 112]
    ],
    0xc23f2c
  ),
  triangle(
    [
      [234, 92],
      [204, 100],
      [226, 112]
    ],
    0xc23f2c
  ),
  capsule(108, 112, 104, 76, 0xe0553f, 12),
  capsule(148, 112, 152, 76, 0xe0553f, 12),
  {
    shape: 'ellipse',
    x: 128,
    y: 152,
    width: 188,
    height: 122,
    color: 0xf2624a,
    stroke: { color: 0xa83424, width: 5 }
  },
  { shape: 'ellipse', x: 128, y: 134, width: 146, height: 72, color: 0xff9a7d, alpha: 0.5 },
  { shape: 'circle', x: 104, y: 68, radius: 19, color: 0xffffff },
  { shape: 'circle', x: 152, y: 68, radius: 19, color: 0xffffff },
  { shape: 'circle', x: 104, y: 70, radius: 10, color: 0x2a1410 },
  { shape: 'circle', x: 152, y: 70, radius: 10, color: 0x2a1410 },
  { shape: 'circle', x: 100, y: 64, radius: 3.4, color: 0xffffff },
  { shape: 'circle', x: 148, y: 64, radius: 3.4, color: 0xffffff },
  { shape: 'ellipse', x: 128, y: 168, width: 40, height: 16, color: 0xa83424, alpha: 0.8 }
];

/** Green sea turtle: domed scute-patterned shell, beak and four flippers. */
const TURTLE: ArtPart[] = [
  // Back flippers
  {
    shape: 'ellipse',
    x: 60,
    y: 76,
    width: 72,
    height: 38,
    color: 0x4fb783,
    angle: 24,
    stroke: { color: 0x1b5f42, width: 4 }
  },
  {
    shape: 'ellipse',
    x: 56,
    y: 192,
    width: 72,
    height: 36,
    color: 0x4fb783,
    angle: -18,
    stroke: { color: 0x1b5f42, width: 4 }
  },
  // Front flippers
  {
    shape: 'ellipse',
    x: 184,
    y: 68,
    width: 92,
    height: 42,
    color: 0x63c98d,
    angle: -28,
    stroke: { color: 0x1b5f42, width: 4 }
  },
  {
    shape: 'ellipse',
    x: 176,
    y: 198,
    width: 92,
    height: 40,
    color: 0x63c98d,
    angle: 22,
    stroke: { color: 0x1b5f42, width: 4 }
  },
  // Shell
  {
    shape: 'ellipse',
    x: 110,
    y: 132,
    width: 188,
    height: 152,
    color: 0x2f9e6f,
    stroke: { color: 0x1b5f42, width: 5 }
  },
  { shape: 'ellipse', x: 86, y: 86, width: 62, height: 34, color: 0x63c98d, alpha: 0.35 },
  // Scutes
  { shape: 'ellipse', x: 110, y: 92, width: 56, height: 48, color: 0x24694a },
  { shape: 'ellipse', x: 110, y: 138, width: 62, height: 52, color: 0x24694a },
  { shape: 'ellipse', x: 110, y: 184, width: 52, height: 44, color: 0x24694a },
  { shape: 'ellipse', x: 62, y: 118, width: 44, height: 40, color: 0x24694a },
  { shape: 'ellipse', x: 62, y: 166, width: 42, height: 38, color: 0x24694a },
  { shape: 'ellipse', x: 156, y: 118, width: 44, height: 40, color: 0x24694a },
  { shape: 'ellipse', x: 156, y: 166, width: 42, height: 38, color: 0x24694a },
  // Neck, head and beak
  capsule(180, 132, 206, 128, 0x63c98d, 46),
  {
    shape: 'circle',
    x: 212,
    y: 126,
    radius: 33,
    color: 0x63c98d,
    stroke: { color: 0x1b5f42, width: 5 }
  },
  {
    shape: 'polygon',
    points: [
      [234, 138],
      [250, 148],
      [234, 162]
    ],
    color: 0xe0b070,
    stroke: { color: 0xb08040, width: 3 }
  },
  { shape: 'circle', x: 216, y: 114, radius: 12, color: 0xffffff },
  { shape: 'circle', x: 220, y: 114, radius: 6.5, color: 0x14342a },
  { shape: 'circle', x: 223, y: 109, radius: 2.6, color: 0xffffff },
  capsule(202, 148, 220, 150, 0x1b5f42, 5)
];

const PUFFERFISH: ArtPart[] = [
  ...pufferSpikes(),
  {
    shape: 'polygon',
    points: [
      [54, 132],
      [8, 104],
      [8, 160]
    ],
    color: 0xd9a52c,
    stroke: { color: 0x9c6f1e, width: 5 }
  },
  { shape: 'ellipse', x: 54, y: 172, width: 42, height: 24, color: 0xd9a52c, angle: 30 },
  { shape: 'ellipse', x: 202, y: 172, width: 42, height: 24, color: 0xd9a52c, angle: -30 },
  {
    shape: 'circle',
    x: 128,
    y: 132,
    radius: 84,
    color: 0xf0c052,
    stroke: { color: 0x9c6f1e, width: 5 }
  },
  { shape: 'ellipse', x: 128, y: 166, width: 130, height: 88, color: 0xfff0c8, alpha: 0.95 },
  {
    shape: 'ellipse',
    x: 92,
    y: 96,
    width: 26,
    height: 20,
    color: 0xc9942e,
    alpha: 0.85,
    angle: -20
  },
  {
    shape: 'ellipse',
    x: 166,
    y: 92,
    width: 22,
    height: 18,
    color: 0xc9942e,
    alpha: 0.85,
    angle: 16
  },
  {
    shape: 'ellipse',
    x: 180,
    y: 140,
    width: 20,
    height: 16,
    color: 0xc9942e,
    alpha: 0.8,
    angle: 10
  },
  { shape: 'circle', x: 100, y: 108, radius: 22, color: 0xffffff },
  { shape: 'circle', x: 158, y: 108, radius: 22, color: 0xffffff },
  { shape: 'circle', x: 103, y: 111, radius: 10.5, color: 0x2f2410 },
  { shape: 'circle', x: 161, y: 111, radius: 10.5, color: 0x2f2410 },
  { shape: 'circle', x: 107, y: 104, radius: 3.6, color: 0xffffff },
  { shape: 'circle', x: 165, y: 104, radius: 3.6, color: 0xffffff },
  { shape: 'ellipse', x: 128, y: 158, width: 32, height: 20, color: 0x9c6f1e },
  { shape: 'ellipse', x: 128, y: 154, width: 22, height: 10, color: 0xc9942e }
];

export const ANIMAL_ART: Record<AnimalId, ArtPart[]> = {
  clownfish: CLOWNFISH,
  octopus: OCTOPUS,
  crab: CRAB,
  turtle: TURTLE,
  pufferfish: PUFFERFISH,
  bluetang: BLUE_TANG
};

export const PLAYER_FISH_ART: ArtPart[] = PLAYER_FISH;

/** The same fish silhouette in each Color Match colour. */
export const COLOR_FISH_ART = {
  red: colorFishParts(COLORS.red.body, COLORS.red.fin),
  blue: colorFishParts(COLORS.blue.body, COLORS.blue.fin),
  yellow: colorFishParts(COLORS.yellow.body, COLORS.yellow.fin),
  green: colorFishParts(COLORS.green.body, COLORS.green.fin)
} satisfies Record<ColorId, ArtPart[]>;

/** Simple collectable/reveal objects used by activities. */
export const OBJECT_ART = {
  shell: [
    {
      shape: 'ellipse',
      x: 64,
      y: 80,
      width: 104,
      height: 84,
      color: 0xffb3c6,
      stroke: { color: 0xff8fab, width: 4 }
    },
    triangle(
      [
        [38, 96],
        [90, 96],
        [64, 126]
      ],
      0xff9eb5
    ),
    capsule(64, 118, 30, 44, 0xff8fab, 4),
    capsule(64, 118, 64, 36, 0xff8fab, 4),
    capsule(64, 118, 98, 44, 0xff8fab, 4)
  ],
  starfish: [starPolygon(64, 64, 56, 26)]
} satisfies Record<string, ArtPart[]>;

export const BUBBLE_ART: ArtPart[] = [
  { shape: 'circle', x: 48, y: 48, radius: 40, color: 0x9fe4ff, alpha: 0.18 },
  {
    shape: 'circle',
    x: 48,
    y: 48,
    radius: 40,
    color: 0xffffff,
    alpha: 0,
    stroke: { color: 0xdcf6ff, width: 4, alpha: 0.9 }
  },
  { shape: 'circle', x: 34, y: 32, radius: 10, color: 0xffffff, alpha: 0.8 },
  { shape: 'circle', x: 62, y: 60, radius: 5, color: 0xffffff, alpha: 0.45 }
];

export const SPARKLE_ART: ArtPart[] = [
  { shape: 'circle', x: 32, y: 32, radius: 14, color: 0xffffff, alpha: 0.45 },
  { shape: 'rect', x: 32, y: 32, width: 8, height: 52, radius: 4, color: 0xffffff },
  { shape: 'rect', x: 32, y: 32, width: 52, height: 8, radius: 4, color: 0xffffff }
];

export const SEAWEED_ART: ArtPart[] = [
  capsule(44, 248, 36, 120, 0x2f8f5b, 22),
  capsule(36, 120, 56, 30, 0x35a067, 20),
  capsule(84, 250, 92, 150, 0x256f47, 20),
  capsule(92, 150, 76, 60, 0x2f8f5b, 18),
  { shape: 'ellipse', x: 30, y: 172, width: 34, height: 20, color: 0x3fae6f, angle: -30 },
  { shape: 'ellipse', x: 104, y: 196, width: 34, height: 20, color: 0x3fae6f, angle: 24 }
];

export const CORAL_ART: ArtPart[] = [
  capsule(96, 176, 60, 92, 0xff8fab, 26),
  capsule(60, 92, 34, 40, 0xff8fab, 22),
  capsule(60, 92, 82, 44, 0xffb3c6, 20),
  capsule(96, 176, 128, 84, 0xff7f9e, 26),
  capsule(128, 84, 112, 36, 0xffb3c6, 20),
  capsule(128, 84, 156, 40, 0xff7f9e, 20),
  capsule(96, 176, 96, 100, 0xffa0b8, 24)
];

export const ICON_ART = {
  back: [
    triangle(
      [
        [62, 18],
        [62, 78],
        [26, 48]
      ],
      0xffffff
    )
  ],
  animals: [
    triangle(
      [
        [30, 48],
        [6, 30],
        [6, 66]
      ],
      0xffffff
    ),
    { shape: 'ellipse', x: 56, y: 48, width: 66, height: 40, color: 0xffffff },
    { shape: 'circle', x: 72, y: 42, radius: 6, color: 0x0b3550 }
  ],
  bubbles: [
    {
      shape: 'circle',
      x: 34,
      y: 58,
      radius: 24,
      color: 0xffffff,
      alpha: 0,
      stroke: { color: 0xffffff, width: 7 }
    },
    {
      shape: 'circle',
      x: 66,
      y: 34,
      radius: 15,
      color: 0xffffff,
      alpha: 0,
      stroke: { color: 0xffffff, width: 6 }
    },
    {
      shape: 'circle',
      x: 74,
      y: 68,
      radius: 10,
      color: 0xffffff,
      alpha: 0,
      stroke: { color: 0xffffff, width: 5 }
    }
  ],
  find: [
    {
      shape: 'circle',
      x: 42,
      y: 42,
      radius: 26,
      color: 0xffffff,
      alpha: 0,
      stroke: { color: 0xffffff, width: 9 }
    },
    capsule(62, 62, 86, 86, 0xffffff, 11)
  ],
  color: [
    // Two fanned paint swatches: chunky rounded rectangles stay clearly distinct
    // from the round bubble glyph and the magnifier at HUD size.
    { shape: 'rect', x: 30, y: 34, width: 40, height: 40, radius: 11, color: 0xffffff, angle: -14 },
    { shape: 'rect', x: 58, y: 58, width: 52, height: 52, radius: 14, color: 0x08243a, angle: -14 },
    { shape: 'rect', x: 58, y: 58, width: 40, height: 40, radius: 11, color: 0xffffff, angle: -14 }
  ],
  count: [
    // Tally strokes: three uprights plus a crossing stroke. Strokes are the one
    // silhouette no other HUD glyph uses, so counting stays recognisable at the
    // ~28 px the HUD renders next to the fish, the bubble cluster, the magnifier,
    // the fanned paint swatches and the speaker.
    capsule(24, 18, 24, 78, 0xffffff, 13),
    capsule(48, 18, 48, 78, 0xffffff, 13),
    capsule(72, 18, 72, 78, 0xffffff, 13),
    capsule(12, 74, 84, 22, 0xffffff, 12)
  ],
  soundOn: [
    triangle(
      [
        [50, 22],
        [50, 74],
        [18, 56],
        [18, 40]
      ],
      0xffffff
    ),
    capsule(58, 36, 68, 48, 0xffffff, 6),
    capsule(68, 48, 58, 60, 0xffffff, 6),
    capsule(70, 26, 82, 48, 0xffffff, 6),
    capsule(82, 48, 70, 70, 0xffffff, 6)
  ],
  soundOff: [
    triangle(
      [
        [44, 22],
        [44, 74],
        [12, 56],
        [12, 40]
      ],
      0xffffff
    ),
    capsule(56, 34, 78, 62, 0xffffff, 7),
    capsule(78, 34, 56, 62, 0xffffff, 7)
  ]
} satisfies Record<string, ArtPart[]>;

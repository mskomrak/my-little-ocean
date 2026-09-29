/**
 * Declarative placeholder-art description.
 *
 * Every visual in the game (animals, player, objects, icons) is described as a
 * list of simple shapes. Keeping art as data means final artwork can replace the
 * placeholders without touching gameplay code, and it keeps the repository free
 * of binary assets during early development.
 */
export type ArtShape = 'ellipse' | 'circle' | 'rect' | 'triangle' | 'line' | 'polygon';

export interface ArtStroke {
  color: number;
  width: number;
  alpha?: number;
}

export interface ArtPart {
  shape: ArtShape;
  color: number;
  alpha?: number;
  /** Rotation in degrees around the part centre. */
  angle?: number;

  /** Centre for ellipse/circle/rect/triangle shapes. */
  x?: number;
  y?: number;

  width?: number;
  height?: number;
  /** Corner radius for rect shapes. */
  radius?: number;

  /** Endpoints for line (capsule) shapes. */
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;

  /** Absolute points for polygon shapes. */
  points?: ReadonlyArray<readonly [number, number]>;

  stroke?: ArtStroke;
}

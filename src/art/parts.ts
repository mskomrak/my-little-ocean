import Phaser from 'phaser';
import type { ArtPart } from './partTypes';

/**
 * Renders the declarative placeholder art into Phaser graphics / textures.
 *
 * Every part is drawn in a local coordinate space centred on the part, so the
 * optional `angle` rotates around the shape's own centre.
 */

function partCenter(part: ArtPart): { x: number; y: number } {
  switch (part.shape) {
    case 'line':
      return { x: ((part.x1 ?? 0) + (part.x2 ?? 0)) / 2, y: ((part.y1 ?? 0) + (part.y2 ?? 0)) / 2 };
    case 'polygon': {
      const points = part.points ?? [];
      if (points.length === 0) {
        return { x: 0, y: 0 };
      }
      let sumX = 0;
      let sumY = 0;
      for (const [px, py] of points) {
        sumX += px;
        sumY += py;
      }
      return { x: sumX / points.length, y: sumY / points.length };
    }
    default:
      return { x: part.x ?? 0, y: part.y ?? 0 };
  }
}

export function drawArtPart(graphics: Phaser.GameObjects.Graphics, part: ArtPart): void {
  const { x, y } = partCenter(part);
  const alpha = part.alpha ?? 1;

  graphics.save();
  graphics.translateCanvas(x, y);
  if (part.angle) {
    graphics.rotateCanvas(Phaser.Math.DegToRad(part.angle));
  }

  switch (part.shape) {
    case 'ellipse': {
      graphics.fillStyle(part.color, alpha);
      graphics.fillEllipse(0, 0, part.width ?? 0, part.height ?? 0);
      if (part.stroke) {
        graphics.lineStyle(part.stroke.width, part.stroke.color, part.stroke.alpha ?? 1);
        graphics.strokeEllipse(0, 0, part.width ?? 0, part.height ?? 0);
      }
      break;
    }
    case 'circle': {
      graphics.fillStyle(part.color, alpha);
      graphics.fillCircle(0, 0, part.radius ?? 0);
      if (part.stroke) {
        graphics.lineStyle(part.stroke.width, part.stroke.color, part.stroke.alpha ?? 1);
        graphics.strokeCircle(0, 0, part.radius ?? 0);
      }
      break;
    }
    case 'rect': {
      const width = part.width ?? 0;
      const height = part.height ?? 0;
      const radius = part.radius ?? 0;
      graphics.fillStyle(part.color, alpha);
      if (radius > 0) {
        graphics.fillRoundedRect(-width / 2, -height / 2, width, height, radius);
      } else {
        graphics.fillRect(-width / 2, -height / 2, width, height);
      }
      if (part.stroke) {
        graphics.lineStyle(part.stroke.width, part.stroke.color, part.stroke.alpha ?? 1);
        graphics.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);
      }
      break;
    }
    case 'triangle': {
      const width = part.width ?? 0;
      const height = part.height ?? 0;
      graphics.fillStyle(part.color, alpha);
      graphics.fillTriangle(0, -height / 2, -width / 2, height / 2, width / 2, height / 2);
      break;
    }
    case 'line': {
      const x1 = (part.x1 ?? 0) - x;
      const y1 = (part.y1 ?? 0) - y;
      const x2 = (part.x2 ?? 0) - x;
      const y2 = (part.y2 ?? 0) - y;
      graphics.fillStyle(part.color, alpha);
      graphics.fillCircle(x1, y1, (part.width ?? 0) / 2);
      graphics.fillCircle(x2, y2, (part.width ?? 0) / 2);
      graphics.lineStyle(part.width ?? 0, part.color, alpha);
      graphics.beginPath();
      graphics.moveTo(x1, y1);
      graphics.lineTo(x2, y2);
      graphics.strokePath();
      break;
    }
    case 'polygon': {
      const points = (part.points ?? []).map(([px, py]) => ({ x: px - x, y: py - y }));
      graphics.fillStyle(part.color, alpha);
      graphics.fillPoints(points, true);
      if (part.stroke) {
        graphics.lineStyle(part.stroke.width, part.stroke.color, part.stroke.alpha ?? 1);
        graphics.strokePoints(points, true, true);
      }
      break;
    }
    default:
      break;
  }

  graphics.restore();
}

export function drawArt(graphics: Phaser.GameObjects.Graphics, parts: readonly ArtPart[]): void {
  for (const part of parts) {
    drawArtPart(graphics, part);
  }
}

export interface TextureSpec {
  key: string;
  width: number;
  height: number;
  parts: readonly ArtPart[];
}

/** Render declarative art into a reusable texture. Existing textures are kept. */
export function createTextureFromArt(
  scene: Phaser.Scene,
  spec: TextureSpec,
  overwrite = false
): void {
  if (!overwrite && scene.textures.exists(spec.key)) {
    return;
  }

  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);
  drawArt(graphics, spec.parts);
  graphics.generateTexture(spec.key, spec.width, spec.height);
  graphics.destroy();
}

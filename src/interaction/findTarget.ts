export interface InteractionTarget {
  id: string;
  x: number;
  y: number;
  /** Generous touch radius, normally larger than the visible object. */
  radius: number;
}

/**
 * Forgiving target selection.
 *
 * Targets are expected to have generous radii. When several overlap the most
 * central one wins, so a slightly imprecise touch still picks the object the
 * child was aiming at instead of failing.
 */
export function findTargetAt(
  targets: readonly InteractionTarget[],
  x: number,
  y: number
): InteractionTarget | null {
  let best: InteractionTarget | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const target of targets) {
    if (target.radius <= 0) {
      continue;
    }
    const distance = Math.hypot(x - target.x, y - target.y);
    if (distance > target.radius) {
      continue;
    }
    const score = distance / target.radius;
    if (score < bestScore) {
      bestScore = score;
      best = target;
    }
  }

  return best;
}

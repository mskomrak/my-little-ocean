import { describe, expect, it } from 'vitest';
import { findTargetAt, type InteractionTarget } from '../src/interaction/findTarget';

const targets: InteractionTarget[] = [
  { id: 'octopus', x: 100, y: 100, radius: 60 },
  { id: 'crab', x: 220, y: 100, radius: 50 }
];

describe('findTargetAt', () => {
  it('finds a target inside its generous radius', () => {
    expect(findTargetAt(targets, 100, 100)?.id).toBe('octopus');
    expect(findTargetAt(targets, 150, 100)?.id).toBe('octopus');
    expect(findTargetAt(targets, 220, 140)?.id).toBe('crab');
  });

  it('returns null when nothing is close enough', () => {
    expect(findTargetAt(targets, 10, 10)).toBeNull();
    expect(findTargetAt(targets, 400, 400)).toBeNull();
  });

  it('picks the most central target when several overlap', () => {
    const overlapping: InteractionTarget[] = [
      { id: 'big', x: 100, y: 100, radius: 100 },
      { id: 'small', x: 120, y: 100, radius: 40 }
    ];
    expect(findTargetAt(overlapping, 125, 100)?.id).toBe('small');
    expect(findTargetAt(overlapping, 60, 100)?.id).toBe('big');
  });

  it('ignores degenerate radii', () => {
    expect(findTargetAt([{ id: 'none', x: 0, y: 0, radius: 0 }], 0, 0)).toBeNull();
  });

  it('handles an empty list', () => {
    expect(findTargetAt([], 5, 5)).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { pickBubbleReveal } from '../src/activities/bubblePop/content';
import type { RandomSource } from '../src/game/random';

function sequenceRandom(values: number[]): RandomSource {
  let index = 0;
  return () => {
    const value = values[Math.min(index, values.length - 1)] ?? 0;
    index += 1;
    return value;
  };
}

describe('pickBubbleReveal', () => {
  it('mostly returns empty bubbles', () => {
    const reveal = pickBubbleReveal({
      animalIds: ['octopus', 'crab'],
      random: sequenceRandom([0.9])
    });
    expect(reveal).toEqual({ kind: 'empty' });
  });

  it('can reveal a registered animal', () => {
    const reveal = pickBubbleReveal({
      animalIds: ['octopus', 'crab'],
      random: sequenceRandom([0.1, 0.99])
    });
    expect(reveal).toEqual({ kind: 'animal', id: 'crab' });
  });

  it('can reveal a simple object', () => {
    const reveal = pickBubbleReveal({
      animalIds: ['octopus'],
      random: sequenceRandom([0.5, 0])
    });
    expect(reveal).toEqual({ kind: 'object', object: 'shell' });
  });

  it('never reveals animals when none are registered', () => {
    const object = pickBubbleReveal({ animalIds: [], random: sequenceRandom([0.1, 0.99]) });
    expect(object.kind).toBe('object');

    const empty = pickBubbleReveal({ animalIds: [], random: sequenceRandom([0.9]) });
    expect(empty).toEqual({ kind: 'empty' });
  });

  it('is robust to malformed random values', () => {
    const low = pickBubbleReveal({ animalIds: ['a'], random: () => -5 });
    expect(low.kind).toBe('animal');

    const high = pickBubbleReveal({ animalIds: ['a'], random: () => 50 });
    expect(high).toEqual({ kind: 'empty' });

    const nan = pickBubbleReveal({ animalIds: ['a'], random: () => Number.NaN });
    expect(nan.kind).toBe('animal');
  });
});

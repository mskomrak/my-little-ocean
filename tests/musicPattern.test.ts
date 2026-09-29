import { describe, expect, it } from 'vitest';
import { MUSIC_DRONE, MUSIC_EVENTS, MUSIC_LOOP_SECONDS } from '../src/audio/musicPattern';

describe('ambient music pattern', () => {
  it('loops over a long, predictable stretch', () => {
    expect(MUSIC_LOOP_SECONDS).toBeGreaterThanOrEqual(20);
    expect(MUSIC_LOOP_SECONDS).toBeLessThanOrEqual(30);
  });

  it('keeps every note inside the loop and quiet', () => {
    expect(MUSIC_EVENTS.length).toBeGreaterThan(0);

    for (const note of MUSIC_EVENTS) {
      expect(note.time).toBeGreaterThanOrEqual(0);
      expect(note.time).toBeLessThan(MUSIC_LOOP_SECONDS);
      expect(note.duration).toBeGreaterThan(0);
      expect(note.gain).toBeGreaterThan(0);
      // Nothing is allowed to get loud: this is background ambience.
      expect(note.gain).toBeLessThanOrEqual(0.12);
    }
  });

  it('never grows the arrangement over time', () => {
    const inFirstHalf = MUSIC_EVENTS.filter((note) => note.time < MUSIC_LOOP_SECONDS / 2);
    const inSecondHalf = MUSIC_EVENTS.filter((note) => note.time >= MUSIC_LOOP_SECONDS / 2);
    const loudest = (notes: typeof inFirstHalf): number =>
      notes.reduce((max, note) => Math.max(max, note.gain), 0);

    // No build-up: the second half is no louder or busier than the first.
    expect(loudest(inSecondHalf)).toBeLessThanOrEqual(loudest(inFirstHalf));
    expect(inSecondHalf.length).toBeLessThanOrEqual(inFirstHalf.length);
  });

  it('holds a steady, quiet drone', () => {
    expect(MUSIC_DRONE.length).toBeGreaterThan(0);
    for (const layer of MUSIC_DRONE) {
      expect(layer.frequency).toBeLessThan(120);
      expect(layer.gain).toBeGreaterThan(0);
      expect(layer.gain).toBeLessThanOrEqual(0.2);
    }
  });
});

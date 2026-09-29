import { describe, expect, it } from 'vitest';
import {
  cornerZoneSize,
  cornerZones,
  DEFAULT_HOLD_MS,
  ParentGesture
} from '../src/interaction/parentGesture';

const WIDTH = 1000;
const HEIGHT = 600;

function createGesture(options = {}): ParentGesture {
  return new ParentGesture(cornerZones(WIDTH, HEIGHT), options);
}

const LEFT = { id: 1, x: 20, y: 20 };
const RIGHT = { id: 2, x: WIDTH - 20, y: 20 };

describe('corner geometry', () => {
  it('places square zones in the two top corners', () => {
    const zones = cornerZones(WIDTH, HEIGHT);
    const size = cornerZoneSize(WIDTH, HEIGHT);

    expect(zones.left).toEqual({ x: 0, y: 0, width: size, height: size });
    expect(zones.right).toEqual({ x: WIDTH - size, y: 0, width: size, height: size });
    expect(size).toBeGreaterThanOrEqual(72);
    expect(size).toBeLessThanOrEqual(132);
  });

  it('keeps the zones proportional on small and large screens', () => {
    expect(cornerZoneSize(844, 390)).toBe(72);
    expect(cornerZoneSize(1366, 1024)).toBe(132);
  });
});

describe('ParentGesture', () => {
  it('does nothing with a single corner held', () => {
    const gesture = createGesture();
    gesture.press(LEFT.id, LEFT.x, LEFT.y, 0);

    expect(gesture.isCaptured(LEFT.id)).toBe(true);
    expect(gesture.isCaptured(RIGHT.id)).toBe(false);

    const snapshot = gesture.update(10000);
    expect(snapshot.progress).toBe(0);
    expect(snapshot.completed).toBe(false);
    expect(snapshot.held).toEqual({ left: true, right: false });
  });

  it('ignores presses outside the corners', () => {
    const gesture = createGesture();
    gesture.press(9, WIDTH / 2, HEIGHT / 2, 0);
    expect(gesture.isCaptured(9)).toBe(false);
    expect(gesture.update(9000).progress).toBe(0);
  });

  it('completes after both corners are held for the full time', () => {
    const gesture = createGesture();
    gesture.press(LEFT.id, LEFT.x, LEFT.y, 1000);
    gesture.press(RIGHT.id, RIGHT.x, RIGHT.y, 1200);

    expect(gesture.update(1200).progress).toBe(0);
    expect(gesture.update(1200 + DEFAULT_HOLD_MS / 2).progress).toBeCloseTo(0.5, 5);

    const done = gesture.update(1200 + DEFAULT_HOLD_MS);
    expect(done.completed).toBe(true);
    expect(done.progress).toBe(1);
  });

  it('completes only once and clears its state', () => {
    const gesture = createGesture();
    gesture.press(LEFT.id, LEFT.x, LEFT.y, 0);
    gesture.press(RIGHT.id, RIGHT.x, RIGHT.y, 100);

    expect(gesture.update(100 + DEFAULT_HOLD_MS).completed).toBe(true);
    expect(gesture.update(100 + DEFAULT_HOLD_MS + 100).completed).toBe(false);
    expect(gesture.isCaptured(LEFT.id)).toBe(false);
  });

  it('cancels when a finger is released early', () => {
    const gesture = createGesture();
    gesture.press(LEFT.id, LEFT.x, LEFT.y, 0);
    gesture.press(RIGHT.id, RIGHT.x, RIGHT.y, 100);
    expect(gesture.update(1000).progress).toBeGreaterThan(0);

    gesture.release(RIGHT.id);
    const snapshot = gesture.update(DEFAULT_HOLD_MS * 3);
    expect(snapshot.completed).toBe(false);
    expect(snapshot.progress).toBe(0);
    expect(gesture.isCaptured(LEFT.id)).toBe(false);
  });

  it('cancels when a finger slips out of its corner', () => {
    const gesture = createGesture();
    gesture.press(LEFT.id, LEFT.x, LEFT.y, 0);
    gesture.press(RIGHT.id, RIGHT.x, RIGHT.y, 100);

    gesture.move(LEFT.id, WIDTH / 2, HEIGHT / 2);
    expect(gesture.isCaptured(LEFT.id)).toBe(false);
    expect(gesture.update(DEFAULT_HOLD_MS * 2).completed).toBe(false);
  });

  it('does not start when the two presses are not simultaneous', () => {
    const gesture = createGesture({ simultaneousMs: 400 });
    gesture.press(LEFT.id, LEFT.x, LEFT.y, 0);
    gesture.press(RIGHT.id, RIGHT.x, RIGHT.y, 5000);

    expect(gesture.update(5000).progress).toBe(0);
    expect(gesture.update(5000 + DEFAULT_HOLD_MS * 2).completed).toBe(false);
  });

  it('treats two quick corner taps as nothing', () => {
    const gesture = createGesture();
    gesture.press(LEFT.id, LEFT.x, LEFT.y, 0);
    gesture.release(LEFT.id);
    gesture.press(RIGHT.id, RIGHT.x, RIGHT.y, 200);
    gesture.release(RIGHT.id);

    expect(gesture.update(10000).completed).toBe(false);
  });

  it('can be reset explicitly, for example on backgrounding', () => {
    const gesture = createGesture();
    gesture.press(LEFT.id, LEFT.x, LEFT.y, 0);
    gesture.press(RIGHT.id, RIGHT.x, RIGHT.y, 100);

    gesture.cancel();
    expect(gesture.isCaptured(LEFT.id)).toBe(false);
    expect(gesture.update(DEFAULT_HOLD_MS * 2).completed).toBe(false);
  });
});

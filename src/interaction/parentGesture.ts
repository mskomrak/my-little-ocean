/**
 * Adult-only parent gate.
 *
 * Holding both top corners simultaneously for a few seconds opens settings. The
 * timing rules live here as a pure module (no Phaser imports) so they can be
 * unit tested; the reef scene only feeds pointer positions and timestamps and
 * reads back progress for the corner rings.
 */

export interface CornerZone {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CornerZones {
  left: CornerZone;
  right: CornerZone;
}

export type CornerSide = 'left' | 'right';

export interface ParentGestureOptions {
  /** How long both corners must be held, in milliseconds. */
  holdMs?: number;
  /**
   * How far apart the two presses may land and still count as simultaneous.
   * A resting hand plus a later touch on the opposite corner must not start the
   * hold, because that is exactly what an accidental grip looks like.
   */
  simultaneousMs?: number;
}

export interface ParentGestureSnapshot {
  /** 0 until both corners are held, then 0..1. */
  progress: number;
  completed: boolean;
  /** Which corners currently hold a captured pointer, for the corner rings. */
  held: { left: boolean; right: boolean };
}

export const DEFAULT_HOLD_MS = 3000;
export const DEFAULT_SIMULTANEOUS_MS = 600;

/** Shared corner geometry so the HUD can stay clear of the gesture zones. */
export function cornerZoneSize(width: number, height: number): number {
  return Math.min(Math.max(Math.min(width, height) * 0.16, 72), 132);
}

export function cornerZones(width: number, height: number): CornerZones {
  const size = cornerZoneSize(width, height);
  return {
    left: { x: 0, y: 0, width: size, height: size },
    right: { x: Math.max(0, width - size), y: 0, width: size, height: size }
  };
}

function contains(zone: CornerZone, x: number, y: number): boolean {
  return x >= zone.x && x <= zone.x + zone.width && y >= zone.y && y <= zone.y + zone.height;
}

interface Capture {
  side: CornerSide;
  time: number;
}

/**
 * Tracks two simultaneous corner presses.
 *
 * Anything short of a clean, deliberate hold cancels without side effects:
 * a single corner, two quick taps, a press that slides out of its zone, or a
 * release before the hold completes.
 */
export class ParentGesture {
  private zones: CornerZones;

  private readonly holdMs: number;

  private readonly simultaneousMs: number;

  private readonly captures = new Map<number, Capture>();

  private holdStart: number | null = null;

  constructor(zones: CornerZones, options: ParentGestureOptions = {}) {
    this.zones = zones;
    this.holdMs = options.holdMs ?? DEFAULT_HOLD_MS;
    this.simultaneousMs = options.simultaneousMs ?? DEFAULT_SIMULTANEOUS_MS;
  }

  get requiredHoldMs(): number {
    return this.holdMs;
  }

  setZones(zones: CornerZones): void {
    this.zones = zones;
    this.cancel();
  }

  /** True while this pointer is one half of a (potential) corner hold. */
  isCaptured(pointerId: number): boolean {
    return this.captures.has(pointerId);
  }

  press(pointerId: number, x: number, y: number, time: number): void {
    if (this.captures.has(pointerId)) {
      return;
    }

    const side = this.sideAt(x, y);
    if (!side || this.captureFor(side)) {
      return;
    }

    this.captures.set(pointerId, { side, time });
    this.refreshHold();
  }

  move(pointerId: number, x: number, y: number): void {
    const capture = this.captures.get(pointerId);
    if (!capture) {
      return;
    }
    if (!contains(this.zones[capture.side], x, y)) {
      // Sliding out of the corner cancels the whole hold.
      this.cancel();
    }
  }

  release(pointerId: number): void {
    if (!this.captures.has(pointerId)) {
      return;
    }
    // Releasing either finger cancels: the gate must be one clean two-finger hold.
    this.cancel();
  }

  update(time: number): ParentGestureSnapshot {
    const held = {
      left: this.captureFor('left') !== undefined,
      right: this.captureFor('right') !== undefined
    };

    if (this.holdStart === null) {
      return { progress: 0, completed: false, held };
    }

    const elapsed = time - this.holdStart;
    if (elapsed >= this.holdMs) {
      this.cancel();
      return { progress: 1, completed: true, held: { left: false, right: false } };
    }

    return { progress: Math.min(Math.max(elapsed / this.holdMs, 0), 1), completed: false, held };
  }

  cancel(): void {
    this.captures.clear();
    this.holdStart = null;
  }

  private captureFor(side: CornerSide): Capture | undefined {
    for (const capture of this.captures.values()) {
      if (capture.side === side) {
        return capture;
      }
    }
    return undefined;
  }

  private sideAt(x: number, y: number): CornerSide | null {
    if (contains(this.zones.left, x, y)) {
      return 'left';
    }
    if (contains(this.zones.right, x, y)) {
      return 'right';
    }
    return null;
  }

  private refreshHold(): void {
    const left = this.captureFor('left');
    const right = this.captureFor('right');
    if (left && right && Math.abs(left.time - right.time) <= this.simultaneousMs) {
      this.holdStart = Math.max(left.time, right.time);
    } else {
      this.holdStart = null;
    }
  }
}

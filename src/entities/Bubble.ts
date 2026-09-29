import Phaser from 'phaser';
import type { BubbleReveal } from '../activities/bubblePop/content';
import { TextureKeys } from '../art/keys';
import { Depth } from '../game/depth';
import type { InteractionTarget } from '../interaction/findTarget';
import type { Interactable } from '../interaction/InteractionSystem';

const TAU = Math.PI * 2;

let bubbleCounter = 0;

export interface BubbleOptions {
  scale?: number;
  riseSpeed?: number;
}

/**
 * A floating bubble. Popping is immediate and idempotent, so double taps or
 * taps during the pop animation can never throw or wedge the activity.
 */
export class Bubble implements Interactable {
  readonly interactionId: string;

  readonly reveal: BubbleReveal;

  readonly image: Phaser.GameObjects.Image;

  onPop?: (bubble: Bubble) => void;

  private readonly baseX: number;

  private readonly riseSpeed: number;

  private readonly swayAmplitude: number;

  private readonly swayPeriodMs: number;

  private readonly phase: number;

  private readonly touchRadius: number;

  private popped = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    reveal: BubbleReveal,
    options: BubbleOptions = {}
  ) {
    bubbleCounter += 1;
    this.interactionId = `bubble:${bubbleCounter}`;
    this.reveal = reveal;
    this.baseX = x;
    this.riseSpeed = options.riseSpeed ?? 46 + Math.random() * 44;
    this.swayAmplitude = 12 + Math.random() * 24;
    this.swayPeriodMs = 2400 + Math.random() * 2200;
    this.phase = Math.random() * TAU;

    this.image = scene.add
      .image(x, y, TextureKeys.bubble)
      .setDepth(Depth.creatures)
      .setScale(options.scale ?? 0.55 + Math.random() * 0.45);

    this.touchRadius = Math.max(this.image.displayWidth, this.image.displayHeight) * 0.5 * 0.8;
  }

  get x(): number {
    return this.image.x;
  }

  get y(): number {
    return this.image.y;
  }

  get isPopped(): boolean {
    return this.popped;
  }

  getInteractionTarget(): InteractionTarget {
    return { id: this.interactionId, x: this.image.x, y: this.image.y, radius: this.touchRadius };
  }

  interact(): void {
    if (this.popped) {
      return;
    }
    this.popped = true;
    this.onPop?.(this);
  }

  /** Returns `false` once the bubble has left the top of the play area. */
  update(deltaMs: number, timeMs: number, topLimit: number): boolean {
    const dt = Math.min(deltaMs, 60) / 1000;
    this.image.y -= this.riseSpeed * dt;
    this.image.x =
      this.baseX + Math.sin((timeMs / this.swayPeriodMs) * TAU + this.phase) * this.swayAmplitude;

    if (this.popped || this.image.y < topLimit) {
      return false;
    }
    return true;
  }

  destroy(): void {
    if (this.image.active) {
      this.image.destroy();
    }
  }
}

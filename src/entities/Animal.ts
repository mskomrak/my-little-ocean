import Phaser from 'phaser';
import type { AnimalDefinition } from '../animals/types';
import { Depth } from '../game/depth';
import type { InteractionTarget } from '../interaction/findTarget';
import type { Interactable } from '../interaction/InteractionSystem';
import { burstBubbles, burstSparkles, popRing } from '../ui/effects';

const TAU = Math.PI * 2;

interface ReactionState {
  scale: number;
  rotationDeg: number;
  dx: number;
  dy: number;
}

/**
 * A single reef animal.
 *
 * Idle motion and touch reactions are driven entirely by the animal's
 * definition. Reactions restart cleanly on every touch, which is what makes
 * rapid repeated tapping safe.
 */
export class Animal implements Interactable {
  readonly definition: AnimalDefinition;

  readonly sprite: Phaser.GameObjects.Image;

  readonly interactionId: string;

  onInteract?: (animal: Animal) => void;

  private readonly scene: Phaser.Scene;

  private readonly anchor = new Phaser.Math.Vector2();

  private readonly reaction: ReactionState = { scale: 1, rotationDeg: 0, dx: 0, dy: 0 };

  private reactionTween?: Phaser.Tweens.Tween;

  private squashTween?: Phaser.Tweens.Tween;

  private wiggleTween?: Phaser.Tweens.Tween;

  private readonly phase: number;

  private readonly hitRadius: number;

  private squash = 1;

  private faceLeft = false;

  constructor(scene: Phaser.Scene, definition: AnimalDefinition, x: number, y: number) {
    this.scene = scene;
    this.definition = definition;
    this.interactionId = `animal:${definition.id}`;
    this.anchor.set(x, y);
    this.phase = Math.random() * TAU;

    this.sprite = scene.add
      .image(x, y, definition.spriteKey)
      .setDepth(Depth.creatures)
      .setScale(definition.displayScale);

    const longest = Math.max(this.sprite.displayWidth, this.sprite.displayHeight);
    this.hitRadius = longest * 0.5 * definition.hitRadiusFactor;
  }

  get x(): number {
    return this.sprite.x;
  }

  get y(): number {
    return this.sprite.y;
  }

  get radius(): number {
    return this.hitRadius;
  }

  getInteractionTarget(): InteractionTarget {
    return { id: this.interactionId, x: this.sprite.x, y: this.sprite.y, radius: this.hitRadius };
  }

  interact(): void {
    this.playReaction();
    this.onInteract?.(this);
  }

  setAnchor(x: number, y: number): void {
    this.anchor.set(x, y);
  }

  /** Ambient motion; `focusX` is the player fish position so animals can face it. */
  update(timeMs: number, focusX?: number): void {
    const idle = this.definition.idle;
    const phaseMs = this.phase * 1000;

    const bob = Math.sin(((timeMs + phaseMs) / idle.bobPeriodMs) * TAU) * idle.bobAmplitude;
    const sway = Math.sin(((timeMs + phaseMs) / idle.swayPeriodMs) * TAU) * idle.swayAmplitude;
    const driftX =
      idle.driftX > 0
        ? Math.sin((timeMs / idle.driftPeriodMs) * TAU + this.phase) * idle.driftX
        : 0;
    const driftY =
      idle.driftY > 0
        ? Math.cos((timeMs / idle.driftPeriodMs) * TAU + this.phase * 1.7) * idle.driftY
        : 0;
    const pulse =
      idle.pulseAmplitude > 0
        ? Math.sin(((timeMs + phaseMs) / idle.pulsePeriodMs) * TAU) * idle.pulseAmplitude
        : 0;

    const x = this.anchor.x + sway + driftX + this.reaction.dx;
    const y = this.anchor.y + bob + driftY + this.reaction.dy;

    const swayRatio = idle.swayAmplitude > 0 ? sway / idle.swayAmplitude : 0;
    const tilt = -swayRatio * 7 + this.reaction.rotationDeg;

    const scale = this.definition.displayScale * (1 + pulse) * this.reaction.scale * this.squash;

    this.sprite.setPosition(x, y);
    this.sprite.setScale(scale);
    this.sprite.setRotation(Phaser.Math.DegToRad(this.faceLeft ? -tilt : tilt));

    if (focusX !== undefined) {
      this.faceLeft = focusX < x;
      this.sprite.setFlipX(this.faceLeft);
    }
  }

  /** Neutral, non-punishing response used by educational activities. */
  gentleWiggle(): void {
    this.squashTween?.remove();
    this.wiggleTween?.remove();
    this.squash = 1;
    this.squashTween = this.scene.tweens.add({
      targets: this,
      squash: 1.08,
      duration: 110,
      yoyo: true,
      repeat: 1,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.squash = 1;
        this.squashTween = undefined;
      }
    });
    this.wiggleTween = this.scene.tweens.add({
      targets: this.reaction,
      rotationDeg: { from: -6, to: 6 },
      duration: 90,
      yoyo: true,
      repeat: 2,
      onComplete: () => {
        this.reaction.rotationDeg = 0;
        this.wiggleTween = undefined;
      }
    });
  }

  destroy(): void {
    this.reactionTween?.remove();
    this.squashTween?.remove();
    this.wiggleTween?.remove();
    this.sprite.destroy();
  }

  private playReaction(): void {
    const reaction = this.definition.reaction;

    this.reactionTween?.remove();
    this.squashTween?.remove();
    this.reaction.scale = 1;
    this.reaction.rotationDeg = 0;
    this.reaction.dx = 0;
    this.reaction.dy = 0;
    this.squash = 1;

    this.reactionTween = this.scene.tweens.add({
      targets: this.reaction,
      scale: reaction.scaleTo,
      rotationDeg: reaction.rotateDeg,
      dx: reaction.offsetX,
      dy: reaction.offsetY,
      duration: Math.max(60, reaction.durationMs / 2),
      ease: 'Sine.easeOut',
      yoyo: true,
      onComplete: () => {
        this.reaction.scale = 1;
        this.reaction.rotationDeg = 0;
        this.reaction.dx = 0;
        this.reaction.dy = 0;
        this.reactionTween = undefined;
      }
    });

    this.squashTween = this.scene.tweens.add({
      targets: this,
      squash: 0.85,
      duration: 85,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.squash = 1;
        this.squashTween = undefined;
      }
    });

    const { x, y } = this.sprite;
    burstBubbles(this.scene, x, y - 10, reaction.bubbles, {
      depth: Depth.effects,
      spread: Math.max(20, this.hitRadius * 0.8)
    });
    burstSparkles(this.scene, x, y, reaction.sparkles, {
      depth: Depth.effects,
      tint: 0xfff0b0,
      spread: Math.max(50, this.hitRadius * 1.6)
    });
    popRing(this.scene, x, y, Math.max(22, this.hitRadius * 0.6), { tint: 0xffffff });
  }
}

import Phaser from 'phaser';
import { labelStyle } from './textStyle';

export interface HoldButtonOptions {
  label: string;
  /** How long the press must be maintained. */
  holdMs?: number;
  onConfirm: () => void;
  onPressFeedback?: () => void;
}

const DEFAULT_HOLD_MS = 2000;

/**
 * Destructive-action button that only fires after a deliberate press-and-hold,
 * with a visible fill so the adult can see it working. A single tap can never
 * trigger it, which is what keeps resetting progress child-proof.
 */
export class HoldButton {
  readonly container: Phaser.GameObjects.Container;

  private readonly scene: Phaser.Scene;

  private readonly panel: Phaser.GameObjects.Graphics;

  private readonly progressFill: Phaser.GameObjects.Graphics;

  private readonly labelText: Phaser.GameObjects.Text;

  private readonly holdMs: number;

  private readonly onConfirm: () => void;

  private readonly onPressFeedback?: () => void;

  private width = 240;

  private height = 64;

  private progress = 0;

  private holding = false;

  private completed = false;

  private holdTween?: Phaser.Tweens.Tween;

  constructor(scene: Phaser.Scene, options: HoldButtonOptions) {
    this.scene = scene;
    this.holdMs = options.holdMs ?? DEFAULT_HOLD_MS;
    this.onConfirm = options.onConfirm;
    this.onPressFeedback = options.onPressFeedback;

    this.panel = scene.add.graphics();
    this.progressFill = scene.add.graphics();
    this.labelText = scene.add.text(0, 0, options.label, labelStyle({ size: 24 })).setOrigin(0.5);

    this.container = scene.add.container(0, 0, [this.panel, this.progressFill, this.labelText]);
    this.applyHitArea();
    this.redraw();

    this.container.on('pointerdown', () => this.startHold());
    this.container.on('pointerup', () => this.cancelHold());
    this.container.on('pointerout', () => this.cancelHold());
    scene.input.on(Phaser.Input.Events.POINTER_UP, this.cancelHold, this);
    scene.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.cancelHold, this);
  }

  setLayout(x: number, y: number, width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.container.setPosition(x, y);
    this.labelText.setFontSize(Math.round(Phaser.Math.Clamp(height * 0.4, 16, 26)));
    this.applyHitArea();
    this.redraw();
  }

  setLabel(label: string): void {
    this.labelText.setText(label);
  }

  /** Allows another hold after a previous confirmation. */
  reset(): void {
    this.cancelHold();
    this.completed = false;
    this.progress = 0;
    this.redraw();
  }

  destroy(): void {
    this.holdTween?.remove();
    this.holdTween = undefined;
    this.scene.input.off(Phaser.Input.Events.POINTER_UP, this.cancelHold, this);
    this.scene.input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.cancelHold, this);
    this.container.destroy(true);
  }

  private applyHitArea(): void {
    this.container.setSize(this.width, this.height);
    this.container.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, this.width, this.height),
      Phaser.Geom.Rectangle.Contains
    );
  }

  private startHold(): void {
    if (this.holding || this.completed) {
      return;
    }
    this.holding = true;
    this.onPressFeedback?.();
    this.holdTween = this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: this.holdMs,
      ease: 'Linear',
      onUpdate: (tween) => {
        this.progress = tween.getValue() ?? 0;
        this.redraw();
      },
      onComplete: () => this.finishHold()
    });
  }

  private cancelHold(): void {
    if (!this.holding) {
      return;
    }
    this.holding = false;
    this.holdTween?.remove();
    this.holdTween = undefined;
    this.progress = 0;
    this.redraw();
  }

  private finishHold(): void {
    this.holding = false;
    this.holdTween = undefined;
    this.progress = 1;
    this.completed = true;
    this.redraw();
    this.onConfirm();
  }

  private redraw(): void {
    const w = this.width;
    const h = this.height;
    const radius = h * 0.34;

    this.panel.clear();
    this.panel.fillStyle(0x3d1b2b, 0.78);
    this.panel.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
    this.panel.lineStyle(Math.max(2, h * 0.05), 0xffc4b4, 0.6);
    this.panel.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);

    this.progressFill.clear();
    const inset = 5;
    if (this.progress > 0) {
      const innerWidth = Math.max((w - inset * 2) * this.progress, 12);
      this.progressFill.fillStyle(0xff9d8a, 0.85);
      this.progressFill.fillRoundedRect(
        -w / 2 + inset,
        -h / 2 + inset,
        innerWidth,
        h - inset * 2,
        (h - inset * 2) * 0.34
      );
    }
  }
}

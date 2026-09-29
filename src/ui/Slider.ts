import Phaser from 'phaser';
import { labelStyle } from './textStyle';

export interface SliderOptions {
  label: string;
  /** 0..1. */
  value: number;
  onChange: (value: number) => void;
  /** Called when a drag starts or ends, for one-shot sample feedback. */
  onPress?: () => void;
  onRelease?: () => void;
}

const SIDE_PADDING = 18;
const MIN_KNOB_RADIUS = 12;

/**
 * Adult-facing volume slider.
 *
 * The track is thin but the interactive zone is tall and a little wider than
 * the track, so it is easy to grab. Dragging anywhere on the track works; the
 * value follows the finger live.
 */
export class Slider {
  readonly container: Phaser.GameObjects.Container;

  private readonly scene: Phaser.Scene;

  private readonly track: Phaser.GameObjects.Graphics;

  private readonly knob: Phaser.GameObjects.Arc;

  private readonly labelText: Phaser.GameObjects.Text;

  private readonly valueText: Phaser.GameObjects.Text;

  private readonly zone: Phaser.GameObjects.Zone;

  private readonly onChange: (value: number) => void;

  private readonly onPress?: () => void;

  private readonly onRelease?: () => void;

  private trackWidth = 200;

  private knobRadius = 16;

  private trackY = 0;

  private value: number;

  private dragging = false;

  constructor(scene: Phaser.Scene, options: SliderOptions) {
    this.scene = scene;
    this.onChange = options.onChange;
    this.onPress = options.onPress;
    this.onRelease = options.onRelease;
    this.value = Phaser.Math.Clamp(options.value, 0, 1);

    this.track = scene.add.graphics();
    this.knob = scene.add.circle(0, 0, this.knobRadius, 0xffffff).setStrokeStyle(4, 0x0a3550, 0.65);
    this.labelText = scene.add
      .text(0, 0, options.label, labelStyle({ size: 22 }))
      .setOrigin(0, 0.5);
    this.valueText = scene.add
      .text(0, 0, '', labelStyle({ size: 22, color: '#bfe9ff' }))
      .setOrigin(1, 0.5);
    this.zone = scene.add.zone(0, 0, 10, 10).setOrigin(0, 0);

    this.container = scene.add.container(0, 0, [
      this.track,
      this.knob,
      this.labelText,
      this.valueText,
      this.zone
    ]);

    this.zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.dragging = true;
      this.onPress?.();
      this.applyPointer(pointer);
    });

    scene.input.on(Phaser.Input.Events.POINTER_MOVE, this.handlePointerMove, this);
    scene.input.on(Phaser.Input.Events.POINTER_UP, this.handlePointerUp, this);
    scene.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.handlePointerUp, this);
  }

  get currentValue(): number {
    return this.value;
  }

  setLayout(x: number, y: number, width: number, height: number, labelSize = 22): void {
    this.trackWidth = width;
    this.knobRadius = Math.min(Math.max(height * 0.28, MIN_KNOB_RADIUS), 20);
    this.trackY = height * 0.16;
    this.container.setPosition(x, y);

    // The label sits just above the track so the row stays visually together
    // even when a large landscape screen gives it plenty of height.
    const labelY = this.trackY - this.knobRadius - labelSize * 0.75;
    this.labelText.setFontSize(labelSize);
    this.valueText.setFontSize(labelSize);
    this.labelText.setPosition(-width / 2, labelY);
    this.valueText.setPosition(width / 2, labelY);

    const zoneHeight = Math.max(this.knobRadius * 3, height);
    this.zone.setSize(width + SIDE_PADDING * 2, zoneHeight);
    this.zone.setPosition(-width / 2 - SIDE_PADDING, -zoneHeight / 2);
    this.zone.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, width + SIDE_PADDING * 2, zoneHeight),
      Phaser.Geom.Rectangle.Contains
    );

    this.knob.setRadius(this.knobRadius);
    this.redraw();
  }

  setValue(value: number): void {
    this.value = Phaser.Math.Clamp(value, 0, 1);
    this.redraw();
  }

  setLabel(label: string): void {
    this.labelText.setText(label);
  }

  destroy(): void {
    this.scene.input.off(Phaser.Input.Events.POINTER_MOVE, this.handlePointerMove, this);
    this.scene.input.off(Phaser.Input.Events.POINTER_UP, this.handlePointerUp, this);
    this.scene.input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.handlePointerUp, this);
    this.container.destroy(true);
  }

  private readonly handlePointerMove = (pointer: Phaser.Input.Pointer): void => {
    if (!this.dragging) {
      return;
    }
    this.applyPointer(pointer);
  };

  private readonly handlePointerUp = (): void => {
    if (!this.dragging) {
      return;
    }
    this.dragging = false;
    this.onRelease?.();
  };

  private applyPointer(pointer: Phaser.Input.Pointer): void {
    const left = this.container.x - this.trackWidth / 2;
    const next = Phaser.Math.Clamp((pointer.x - left) / this.trackWidth, 0, 1);
    if (Math.abs(next - this.value) < 0.001) {
      return;
    }
    this.value = next;
    this.redraw();
    this.onChange(next);
  }

  private redraw(): void {
    const width = this.trackWidth;
    const height = Math.max(this.knobRadius * 0.9, 12);
    const half = height / 2;
    const top = this.trackY - half;

    this.track.clear();
    this.track.fillStyle(0x0a2436, 0.72);
    this.track.fillRoundedRect(-width / 2, top, width, height, half);
    if (this.value > 0.001) {
      this.track.fillStyle(0x8fd8ff, 0.95);
      this.track.fillRoundedRect(
        -width / 2,
        top,
        Math.max(width * this.value, height),
        height,
        half
      );
    }

    this.knob.setPosition(-width / 2 + width * this.value, this.trackY);
    this.valueText.setText(`${Math.round(this.value * 100)}%`);
  }
}

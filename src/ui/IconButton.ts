import Phaser from 'phaser';
import { labelStyle } from './textStyle';

export interface IconButtonOptions {
  size: number;
  iconKey: string;
  label?: string;
  labelSize?: number;
  iconFill?: number;
  background?: number;
  backgroundAlpha?: number;
  strokeColor?: number;
  onPress: () => void;
  onPressFeedback?: () => void;
}

/**
 * Large, forgiving circular button.
 *
 * The action fires on press (not release) so a toddler sees a response
 * immediately, and rapid taps simply replay the bounce instead of getting stuck.
 */
export class IconButton {
  readonly container: Phaser.GameObjects.Container;

  private readonly scene: Phaser.Scene;

  private readonly icon: Phaser.GameObjects.Image;

  private readonly labelText?: Phaser.GameObjects.Text;

  private readonly onPress: () => void;

  private readonly onPressFeedback?: () => void;

  private readonly touchRadius: number;

  private enabled = true;

  constructor(scene: Phaser.Scene, options: IconButtonOptions) {
    this.scene = scene;
    this.onPress = options.onPress;
    this.onPressFeedback = options.onPressFeedback;
    this.touchRadius = options.size * 0.66;

    const background = scene.add
      .circle(
        0,
        0,
        options.size / 2,
        options.background ?? 0x0a3550,
        options.backgroundAlpha ?? 0.6
      )
      .setStrokeStyle(Math.max(2, options.size * 0.045), options.strokeColor ?? 0xeaf7ff, 0.55);

    const hasLabel = typeof options.label === 'string' && options.label.length > 0;
    const iconY = hasLabel ? -options.size * 0.08 : 0;
    this.icon = scene.add
      .image(0, iconY, options.iconKey)
      .setDisplaySize(options.size * 0.52, options.size * 0.52)
      .setTint(options.iconFill ?? 0xffffff);

    const children: Phaser.GameObjects.GameObject[] = [background, this.icon];

    if (hasLabel) {
      this.labelText = scene.add
        .text(
          0,
          options.size * 0.62,
          options.label ?? '',
          labelStyle({ size: options.labelSize ?? options.size * 0.24 })
        )
        .setOrigin(0.5);
      children.push(this.labelText);
    }

    this.container = scene.add.container(0, 0, children);
    this.container.setSize(options.size, options.size);
    // Container hit areas are expressed with a top-left origin, so the circle is
    // centred on the container's half-size.
    this.container.setInteractive(
      new Phaser.Geom.Circle(options.size / 2, options.size / 2, this.touchRadius),
      Phaser.Geom.Circle.Contains
    );

    this.container.on('pointerdown', () => this.handlePress());
  }

  get radius(): number {
    return this.touchRadius;
  }

  setPosition(x: number, y: number): this {
    this.container.setPosition(x, y);
    return this;
  }

  setIcon(iconKey: string): this {
    this.icon.setTexture(iconKey);
    return this;
  }

  setLabel(label: string): this {
    this.labelText?.setText(label);
    return this;
  }

  setEnabled(enabled: boolean): this {
    this.enabled = enabled;
    this.container.setAlpha(enabled ? 1 : 0.45);
    return this;
  }

  /** Forgiving hit test used to keep the world from reacting under a button. */
  hitTest(x: number, y: number): boolean {
    const dx = x - this.container.x;
    const dy = y - this.container.y;
    return Math.hypot(dx, dy) <= this.touchRadius;
  }

  destroy(): void {
    this.scene.tweens.killTweensOf(this.container);
    this.container.destroy(true);
  }

  private handlePress(): void {
    if (!this.enabled) {
      return;
    }

    this.onPressFeedback?.();
    this.scene.tweens.killTweensOf(this.container);
    this.container.setScale(1);
    this.scene.tweens.add({
      targets: this.container,
      scale: 0.9,
      duration: 90,
      yoyo: true,
      ease: 'Sine.easeOut'
    });
    this.onPress();
  }
}

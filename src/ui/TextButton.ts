import Phaser from 'phaser';
import { labelStyle } from './textStyle';

export interface TextButtonOptions {
  label: string;
  fontSize?: number;
  selected?: boolean;
  fill?: number;
  onPress: () => void;
  onPressFeedback?: () => void;
}

/**
 * Wide, readable rounded button for adult-facing screens.
 *
 * Press feedback fires immediately and the action follows, matching the rest of
 * the UI so rapid repeated taps stay safe.
 */
export class TextButton {
  readonly container: Phaser.GameObjects.Container;

  private readonly scene: Phaser.Scene;

  private readonly panel: Phaser.GameObjects.Graphics;

  private readonly labelText: Phaser.GameObjects.Text;

  private readonly onPress: () => void;

  private readonly onPressFeedback?: () => void;

  private readonly fill: number;

  private width = 160;

  private height = 56;

  private selected = false;

  private enabled = true;

  constructor(scene: Phaser.Scene, options: TextButtonOptions) {
    this.scene = scene;
    this.onPress = options.onPress;
    this.onPressFeedback = options.onPressFeedback;
    this.fill = options.fill ?? 0x0a3550;
    this.selected = options.selected ?? false;
    this.labelText = scene.add
      .text(0, 0, options.label, labelStyle({ size: options.fontSize ?? 24 }))
      .setOrigin(0.5);

    this.panel = scene.add.graphics();
    this.container = scene.add.container(0, 0, [this.panel, this.labelText]);
    this.applyHitArea();
    this.redraw();

    this.container.on('pointerdown', () => this.handlePress());
  }

  get isSelected(): boolean {
    return this.selected;
  }

  setLayout(x: number, y: number, width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.container.setPosition(x, y);
    this.labelText.setFontSize(Math.round(Phaser.Math.Clamp(height * 0.42, 16, 30)));
    this.applyHitArea();
    this.redraw();
  }

  setLabel(label: string): void {
    this.labelText.setText(label);
  }

  setSelected(selected: boolean): void {
    this.selected = selected;
    this.redraw();
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    this.container.setAlpha(enabled ? 1 : 0.5);
  }

  destroy(): void {
    this.scene.tweens.killTweensOf(this.container);
    this.container.destroy(true);
  }

  private applyHitArea(): void {
    this.container.setSize(this.width, this.height);
    this.container.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, this.width, this.height),
      Phaser.Geom.Rectangle.Contains
    );
  }

  private redraw(): void {
    const w = this.width;
    const h = this.height;
    const radius = h * 0.34;

    this.panel.clear();
    this.panel.fillStyle(this.selected ? 0x2f8fc4 : this.fill, this.selected ? 0.95 : 0.72);
    this.panel.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
    this.panel.lineStyle(
      Math.max(2, h * 0.05),
      this.selected ? 0xffe9a8 : 0xeaf7ff,
      this.selected ? 0.95 : 0.5
    );
    this.panel.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);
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
      scale: 0.94,
      duration: 90,
      yoyo: true,
      ease: 'Sine.easeOut'
    });
    this.onPress();
  }
}

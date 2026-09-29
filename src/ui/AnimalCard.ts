import Phaser from 'phaser';
import type { AnimalDefinition } from '../animals/types';
import { Depth } from '../game/depth';
import { burstSparkles } from './effects';
import { labelStyle } from './textStyle';

export interface AnimalCardOptions {
  definition: AnimalDefinition;
  discovered: boolean;
  onPress: (card: AnimalCard) => void;
  referenceSize?: number;
  /** Hide the caption for picture-only use (for example activity choices). */
  showName?: boolean;
}

/**
 * One entry in the collection.
 *
 * Undiscovered animals are shown as friendly silhouettes with a playful wiggle
 * when touched, never as an error state.
 */
export class AnimalCard {
  readonly container: Phaser.GameObjects.Container;

  readonly definition: AnimalDefinition;

  readonly discovered: boolean;

  private readonly scene: Phaser.Scene;

  private readonly referenceSize: number;

  private readonly image: Phaser.GameObjects.Image;

  private readonly nameText?: Phaser.GameObjects.Text;

  private readonly hitArea: Phaser.Geom.Rectangle;

  private readonly onPress: (card: AnimalCard) => void;

  private layoutScale = 1;

  constructor(scene: Phaser.Scene, options: AnimalCardOptions) {
    this.scene = scene;
    this.definition = options.definition;
    this.discovered = options.discovered;
    this.onPress = options.onPress;
    this.referenceSize = options.referenceSize ?? 220;

    const size = this.referenceSize;

    const panel = scene.add.graphics();
    panel.fillStyle(0x0b3a58, 0.62);
    panel.fillRoundedRect(-size / 2, -size / 2, size, size, size * 0.14);
    panel.lineStyle(Math.max(3, size * 0.014), 0xeaf7ff, 0.4);
    panel.strokeRoundedRect(-size / 2, -size / 2, size, size, size * 0.14);

    this.image = scene.add.image(0, -size * 0.05, options.definition.spriteKey);
    this.image.setDisplaySize(size * 0.56, size * 0.56);

    if (!options.discovered) {
      this.image.setTintFill(0x0a2436).setAlpha(0.94);
    }

    const children: Phaser.GameObjects.GameObject[] = [panel, this.image];

    if (options.showName !== false) {
      this.nameText = scene.add
        .text(0, size * 0.33, options.discovered ? '' : '?', labelStyle({ size: size * 0.12 }))
        .setOrigin(0.5);
      children.push(this.nameText);
    }

    this.container = scene.add.container(0, 0, children).setDepth(Depth.creatures);
    this.hitArea = new Phaser.Geom.Rectangle(0, 0, size, size);
    this.container.setSize(size, size);
    this.container.setInteractive(this.hitArea, Phaser.Geom.Rectangle.Contains);
    this.container.on('pointerdown', () => this.handlePress());

    this.setName(options.definition.name.en);
  }

  setName(name: string): void {
    this.nameText?.setText(this.discovered ? name : '?');
  }

  /** Cards are reused between rounds, so visibility toggles input too. */
  setVisible(visible: boolean): void {
    this.container.setVisible(visible);
    if (visible) {
      this.container.setInteractive(this.hitArea, Phaser.Geom.Rectangle.Contains);
    } else {
      this.container.disableInteractive();
    }
  }

  setPosition(x: number, y: number): void {
    this.container.setPosition(x, y);
  }

  setLayoutScale(scale: number): void {
    this.layoutScale = scale;
    this.container.setScale(scale);
  }

  hitTest(x: number, y: number): boolean {
    const half = (this.referenceSize / 2) * this.layoutScale;
    return Math.abs(x - this.container.x) <= half && Math.abs(y - this.container.y) <= half;
  }

  wiggle(): void {
    this.scene.tweens.killTweensOf(this.container);
    this.container.setScale(this.layoutScale);
    this.scene.tweens.add({
      targets: this.container,
      angle: { from: -5, to: 5 },
      duration: 90,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeInOut',
      onComplete: () => this.container.setAngle(0)
    });
  }

  celebrate(): void {
    this.scene.tweens.killTweensOf(this.container);
    this.container.setScale(this.layoutScale);
    this.scene.tweens.add({
      targets: this.container,
      scale: this.layoutScale * 1.14,
      duration: 220,
      yoyo: true,
      ease: 'Back.easeOut',
      onComplete: () => this.container.setScale(this.layoutScale)
    });
    burstSparkles(this.scene, this.container.x, this.container.y, 6, {
      tint: 0xfff2b0,
      spread: this.referenceSize * 0.7,
      depth: Depth.overlay
    });
  }

  destroy(): void {
    this.scene.tweens.killTweensOf(this.container);
    this.container.destroy(true);
  }

  private handlePress(): void {
    this.onPress(this);
  }
}

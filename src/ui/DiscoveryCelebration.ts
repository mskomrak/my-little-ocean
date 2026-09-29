import Phaser from 'phaser';
import type { AnimalDefinition } from '../animals/types';
import { Depth } from '../game/depth';
import { burstSparkles } from './effects';
import type { SafeAreaInsets } from './safeArea';
import { labelStyle } from './textStyle';

const PANEL_WIDTH = 300;
const PANEL_HEIGHT = 236;
const VISIBLE_MS = 2400;

/**
 * Lightweight, non-blocking "new friend" celebration.
 *
 * It never captures input, disappears on its own and tolerates continued
 * touching, so discovery never interrupts play.
 */
export class DiscoveryCelebration {
  private readonly scene: Phaser.Scene;

  private current?: Phaser.GameObjects.Container;

  private hideTimer?: Phaser.Time.TimerEvent;

  private viewport = { width: 0, height: 0, insetsTop: 0 };

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  show(definition: AnimalDefinition, title: string, name: string): void {
    this.clear();

    const panel = this.scene.add.graphics();
    panel.fillStyle(0x0f4a6b, 0.94);
    panel.fillRoundedRect(-PANEL_WIDTH / 2, -PANEL_HEIGHT / 2, PANEL_WIDTH, PANEL_HEIGHT, 34);
    panel.lineStyle(6, 0xffffff, 0.6);
    panel.strokeRoundedRect(-PANEL_WIDTH / 2, -PANEL_HEIGHT / 2, PANEL_WIDTH, PANEL_HEIGHT, 34);

    const animal = this.scene.add.image(0, -56, definition.spriteKey);
    animal.setDisplaySize(126, 126);

    const titleText = this.scene.add
      .text(0, 26, title, labelStyle({ size: 30, color: '#ffe9a8' }))
      .setOrigin(0.5);

    const nameText = this.scene.add
      .text(0, 72, name.toUpperCase(), labelStyle({ size: 30 }))
      .setOrigin(0.5);

    const container = this.scene.add
      .container(0, 0, [panel, animal, titleText, nameText])
      .setDepth(Depth.overlay);

    this.current = container;
    this.applyViewport();

    const fit = this.fitScale();
    container.setScale(fit * 0.6);
    container.setAlpha(0);
    this.scene.tweens.add({
      targets: container,
      scale: fit,
      alpha: 1,
      duration: 260,
      ease: 'Back.easeOut'
    });

    const x = container.x;
    const y = container.y;
    burstSparkles(this.scene, x, y, 8, { tint: 0xfff2b0, spread: 170, depth: Depth.overlay });
    burstSparkles(this.scene, x, y - 50, 5, { tint: 0xbfe9ff, spread: 120, depth: Depth.overlay });

    this.hideTimer = this.scene.time.delayedCall(VISIBLE_MS, () => this.hide());
  }

  layout(width: number, height: number, insets: SafeAreaInsets): void {
    this.viewport = { width, height, insetsTop: insets.top };
    this.applyViewport();
  }

  destroy(): void {
    this.clear();
  }

  private fitScale(): number {
    if (this.viewport.width === 0) {
      return 1;
    }
    return Math.min(1, (this.viewport.width - 24) / (PANEL_WIDTH + 40));
  }

  private applyViewport(): void {
    if (!this.current || this.viewport.width === 0) {
      return;
    }
    const { width, insetsTop } = this.viewport;
    const fit = this.fitScale();
    this.current.setPosition(width / 2, insetsTop + (PANEL_HEIGHT * fit) / 2 + 18);
    this.current.setScale(fit);
  }

  private hide(): void {
    const container = this.current;
    if (!container) {
      return;
    }
    this.current = undefined;
    this.scene.tweens.add({
      targets: container,
      alpha: 0,
      scale: container.scale * 0.9,
      duration: 300,
      ease: 'Sine.easeIn',
      onComplete: () => container.destroy(true)
    });
  }

  private clear(): void {
    this.hideTimer?.remove();
    this.hideTimer = undefined;
    if (this.current) {
      this.scene.tweens.killTweensOf(this.current);
      this.current.destroy(true);
      this.current = undefined;
    }
  }
}

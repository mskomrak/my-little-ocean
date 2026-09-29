import Phaser from 'phaser';
import { TextureKeys } from '../art/keys';
import { Depth } from '../game/depth';
import type { SafeAreaInsets } from '../ui/safeArea';
import { drawOceanBackground } from './background';

interface DistantFish {
  image: Phaser.GameObjects.Image;
  speed: number;
  baseY: number;
  phase: number;
}

interface DecorPlacement {
  image: Phaser.GameObjects.Image;
  x: number;
  scale: number;
}

/**
 * Background, plants and ambient life for the reef.
 *
 * All positions are relative to the viewport, so the same reef fills an iPad and
 * an iPhone landscape screen without layout-specific code.
 */
export class ReefDecor {
  private readonly scene: Phaser.Scene;

  private readonly graphics: Phaser.GameObjects.Graphics;

  private readonly shafts: Phaser.GameObjects.Rectangle[] = [];

  private readonly distantFish: DistantFish[] = [];

  private readonly corals: DecorPlacement[] = [];

  private readonly seaweeds: DecorPlacement[] = [];

  private readonly foreground: DecorPlacement[] = [];

  private width = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.graphics = scene.add.graphics().setDepth(Depth.background);

    this.createLightShafts();
    this.createDistantFish();
    this.createPlants();
  }

  layout(width: number, height: number, insets: SafeAreaInsets): void {
    this.width = width;

    drawOceanBackground(this.graphics, width, height);

    const top = insets.top;

    this.shafts.forEach((shaft, index) => {
      shaft.setPosition(width * (0.18 + index * 0.3), top - 20);
      shaft.setSize(width * 0.06, height * 1.1);
    });

    this.distantFish.forEach((fish, index) => {
      fish.baseY = top + height * (0.16 + index * 0.13);
      if (fish.image.x > width + 80 || fish.image.x < -80) {
        fish.image.x = -80 - index * 120;
      }
    });

    const baseline = height * 0.98;
    for (const coral of this.corals) {
      coral.image.setPosition(width * coral.x, baseline);
    }
    for (const weed of this.seaweeds) {
      weed.image.setPosition(width * weed.x, baseline);
    }
    for (const weed of this.foreground) {
      weed.image.setPosition(width * weed.x, height + 12);
    }
  }

  update(timeMs: number, deltaMs: number): void {
    const dt = Math.min(deltaMs, 60) / 1000;
    const margin = 90;

    for (const fish of this.distantFish) {
      fish.image.x += fish.speed * dt;
      if (fish.image.x > this.width + margin) {
        fish.image.x = -margin;
      }
      fish.image.y = fish.baseY + Math.sin(timeMs * 0.0004 + fish.phase) * 14;
    }
  }

  destroy(): void {
    this.graphics.destroy();
    for (const shaft of this.shafts) {
      shaft.destroy();
    }
    for (const fish of this.distantFish) {
      fish.image.destroy();
    }
    for (const item of [...this.corals, ...this.seaweeds, ...this.foreground]) {
      item.image.destroy();
    }
    this.shafts.length = 0;
    this.distantFish.length = 0;
    this.corals.length = 0;
    this.seaweeds.length = 0;
    this.foreground.length = 0;
  }

  private createLightShafts(): void {
    for (let i = 0; i < 3; i += 1) {
      const shaft = this.scene.add
        .rectangle(0, 0, 60, 300, 0xdff3ff, 0.07)
        .setOrigin(0.5, 0)
        .setAngle(9 + i * 3)
        .setDepth(Depth.lightShafts);

      this.scene.tweens.add({
        targets: shaft,
        alpha: 0.035,
        duration: 3200 + i * 900,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      this.shafts.push(shaft);
    }
  }

  private createDistantFish(): void {
    for (let i = 0; i < 4; i += 1) {
      const image = this.scene.add
        .image(-120 - i * 160, 200, TextureKeys.playerFish)
        .setDepth(Depth.distantFish)
        .setScale(0.14 + Math.random() * 0.1)
        .setAlpha(0.34)
        .setTint(0xa8dcf5);

      image.setFlipX(Math.random() > 0.5);

      this.distantFish.push({
        image,
        speed: 18 + Math.random() * 26,
        baseY: 200,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  private createPlants(): void {
    const coralSpecs = [
      { x: 0.07, scale: 0.72 },
      { x: 0.44, scale: 0.95 },
      { x: 0.9, scale: 0.6 }
    ];
    const weedSpecs = [
      { x: 0.15, scale: 0.55 },
      { x: 0.3, scale: 0.78 },
      { x: 0.62, scale: 0.5 },
      { x: 0.8, scale: 0.66 }
    ];
    const foregroundSpecs = [
      { x: 0.04, scale: 1.15 },
      { x: 0.97, scale: 1.0 }
    ];

    coralSpecs.forEach((spec, index) => {
      const image = this.scene.add
        .image(0, 0, TextureKeys.coral)
        .setOrigin(0.5, 1)
        .setScale(spec.scale)
        .setDepth(Depth.reef);
      this.addSway(image, 2600 + index * 500, 3.2);
      this.corals.push({ image, x: spec.x, scale: spec.scale });
    });

    weedSpecs.forEach((spec, index) => {
      const image = this.scene.add
        .image(0, 0, TextureKeys.seaweed)
        .setOrigin(0.5, 1)
        .setScale(spec.scale)
        .setDepth(Depth.reef);
      this.addSway(image, 3000 + index * 700, 4.5);
      this.seaweeds.push({ image, x: spec.x, scale: spec.scale });
    });

    foregroundSpecs.forEach((spec, index) => {
      const image = this.scene.add
        .image(0, 0, TextureKeys.seaweed)
        .setOrigin(0.5, 1)
        .setScale(spec.scale)
        .setAlpha(0.8)
        .setDepth(Depth.foreground);
      this.addSway(image, 3400 + index * 800, 5);
      this.foreground.push({ image, x: spec.x, scale: spec.scale });
    });
  }

  private addSway(image: Phaser.GameObjects.Image, duration: number, degrees: number): void {
    this.scene.tweens.add({
      targets: image,
      angle: degrees,
      duration,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }
}

import Phaser from 'phaser';
import {
  createCountingRound,
  isRoundComplete,
  MAX_TARGET_COUNT,
  spokenCountKey,
  type CountingRound
} from '../activities/counting/round';
import { getAnimal } from '../animals/registry';
import { TextureKeys } from '../art/keys';
import { audio, currentLanguage, progressStore } from '../game/context';
import { Depth } from '../game/depth';
import { t, type LanguageCode } from '../localization';
import { drawOceanBackground } from '../reef/background';
import { burstSparkles } from '../ui/effects';
import { Hud } from '../ui/Hud';
import { getSafeAreaInsets, safeBounds } from '../ui/safeArea';
import { labelStyle } from '../ui/textStyle';
import { hudLabels, toggleMute } from './hudHelpers';
import { SceneKeys } from './keys';

/** Every generated creature texture is drawn in a 256 px art box. */
const ART_BOX = 256;
/** One spare fish, so the pool always offers more fish than the round asks for. */
const MAX_FISH = MAX_TARGET_COUNT + 1;
const ROUND_DELAY_MS = 1500;

interface Point {
  x: number;
  y: number;
}

/** A pool fish is tappable once, then swims into its slot and stays there. */
type FishState = 'pool' | 'swimming' | 'placed';

interface PoolFish {
  image: Phaser.GameObjects.Image;
  state: FishState;
  /** Slot this fish was given to, or -1 while it is still in the pool. */
  slotIndex: number;
}

/**
 * Counting: "Give the octopus three fish!".
 *
 * The request is a row of empty slots plus the spoken number word, never a
 * numeral, so nothing has to be read and no number has to be remembered: the
 * row stays on screen for the whole round. Every tap on a pool fish counts
 * exactly once and swims it into a slot. The round ends the instant the last
 * slot is filled, so there is no wrong answer, no timer and no way to fail.
 */
export class CountingScene extends Phaser.Scene {
  private background!: Phaser.GameObjects.Graphics;

  private hud!: Hud;

  private octopusHalo!: Phaser.GameObjects.Arc;

  private octopusImage!: Phaser.GameObjects.Image;

  private promptText!: Phaser.GameObjects.Text;

  private feedbackText!: Phaser.GameObjects.Text;

  private readonly slots: Phaser.GameObjects.Arc[] = [];

  private readonly fish: PoolFish[] = [];

  private round: CountingRound | null = null;

  private roundToken = 0;

  private placed = 0;

  private celebrating = false;

  private octopusCenter: Point = { x: 0, y: 0 };

  private octopusScale = 1;

  private slotArea = { centerX: 0, centerY: 0 };

  private slotPositions: Point[] = [];

  private slotSize = 60;

  private poolArea = { left: 0, centerY: 0, width: 0, height: 0 };

  private poolPositions: Point[] = [];

  private poolScale = 1;

  constructor() {
    super(SceneKeys.counting);
  }

  create(): void {
    this.background = this.add.graphics().setDepth(Depth.background);

    this.octopusHalo = this.add
      .circle(0, 0, 70, 0xffffff, 0.14)
      .setStrokeStyle(6, 0xffffff, 0.5)
      .setDepth(Depth.reef);

    // The host is the registry's octopus, so replacing its art or its definition
    // updates this activity too.
    this.octopusImage = this.add
      .image(0, 0, getAnimal('octopus')?.spriteKey ?? TextureKeys.playerFish)
      .setDepth(Depth.creatures);

    this.promptText = this.add
      .text(0, 0, t('countPrompt', currentLanguage()), labelStyle({ size: 28 }))
      .setOrigin(0.5)
      .setDepth(Depth.hud);
    this.feedbackText = this.add
      .text(0, 0, '', labelStyle({ size: 28, color: '#ffe9a8' }))
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(Depth.overlay);

    this.createSlots();
    this.createFish();

    this.hud = new Hud(this, {
      labels: hudLabels(currentLanguage()),
      onBack: () => this.scene.start(SceneKeys.reef),
      onToggleMute: () => toggleMute(this.hud),
      onPressFeedback: () => audio.play('button')
    });
    this.hud.setMuted(progressStore.settings.muted);

    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);

    this.layout(this.scale.width, this.scale.height);
    this.startRound();
  }

  /** Slots are created once; a round only shows the first `targetCount` of them. */
  private createSlots(): void {
    for (let index = 0; index < MAX_TARGET_COUNT; index += 1) {
      this.slots.push(
        this.add
          .circle(0, 0, 60, 0xffffff, 0.1)
          .setStrokeStyle(4, 0xffffff, 0.45)
          .setDepth(Depth.reef)
          .setVisible(false)
      );
    }
  }

  /** The pool is created once and reused; a round unhides as many fish as it needs. */
  private createFish(): void {
    for (let index = 0; index < MAX_FISH; index += 1) {
      const image = this.add
        .image(0, 0, TextureKeys.playerFish)
        .setDepth(Depth.creatures)
        .setVisible(false);
      const fish: PoolFish = { image, state: 'pool', slotIndex: -1 };
      image.on('pointerdown', () => this.handleFishTap(fish));
      this.fish.push(fish);
    }
  }

  private startRound(): void {
    const round = createCountingRound();
    this.round = round;
    this.roundToken += 1;
    this.placed = 0;
    this.celebrating = false;

    const language = currentLanguage();
    const targetCount = round.targetCount;

    for (let index = 0; index < this.slots.length; index += 1) {
      this.slots[index]?.setVisible(index < targetCount);
    }

    // The pool always holds one fish more than the round asks for, so the child
    // chooses which fish to give instead of simply emptying the screen.
    const poolCount = Math.min(MAX_FISH, targetCount + 1);
    this.fish.forEach((fish, index) => {
      const inPool = index < poolCount;
      fish.state = 'pool';
      fish.slotIndex = -1;
      this.tweens.killTweensOf(fish.image);
      fish.image.setVisible(inPool).setScale(this.poolScale);
      if (inPool) {
        // The whole art box is the hit area, which is larger than the visible
        // fish and still cannot overlap a neighbouring fish.
        fish.image.setInteractive(
          new Phaser.Geom.Rectangle(0, 0, ART_BOX, ART_BOX),
          Phaser.Geom.Rectangle.Contains
        );
      } else {
        fish.image.disableInteractive();
      }
    });

    // Clear the previous celebration before the new round is laid out.
    this.tweens.killTweensOf(this.octopusImage);
    this.octopusImage.setScale(this.octopusScale);
    this.tweens.killTweensOf(this.feedbackText);
    this.feedbackText.setAlpha(0);

    this.layoutRound();
    this.speakCount(targetCount, language);
  }

  private handleFishTap(fish: PoolFish): void {
    audio.unlock();

    const round = this.round;
    // Taps are ignored while the octopus celebrates, so nothing can be counted
    // into the next round, and a fish can only ever be given once.
    if (!round || this.celebrating || fish.state !== 'pool') {
      return;
    }

    fish.state = 'swimming';
    fish.slotIndex = this.placed;
    this.placed += 1;
    fish.image.disableInteractive();

    audio.play('pop');
    this.speakCount(this.placed, currentLanguage());
    this.sendFishToSlot(fish);
    this.pulseOctopus(1.04);

    if (isRoundComplete(round, this.placed)) {
      this.finishRound();
    }
  }

  private sendFishToSlot(fish: PoolFish): void {
    const target = this.slotPositions[fish.slotIndex];
    if (!target) {
      fish.state = 'placed';
      return;
    }

    const scale = this.slotFishScale();
    this.tweens.killTweensOf(fish.image);
    this.tweens.add({
      targets: fish.image,
      x: target.x,
      y: target.y,
      scale,
      duration: 260,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        fish.state = 'placed';
        fish.image.setScale(scale);
        burstSparkles(this, target.x, target.y, 3, {
          tint: 0xdff3ff,
          spread: this.slotSize,
          depth: Depth.effects
        });
      }
    });
  }

  private finishRound(): void {
    const token = ++this.roundToken;
    this.celebrating = true;

    audio.play('success');
    this.pulseOctopus(1.16, 220);
    burstSparkles(this, this.octopusCenter.x, this.octopusCenter.y, 10, {
      tint: 0xfff2b0,
      spread: this.octopusScale * ART_BOX * 0.7,
      depth: Depth.overlay
    });
    this.showFeedback(t('wellDone', currentLanguage()));

    this.time.delayedCall(ROUND_DELAY_MS, () => {
      if (token === this.roundToken && this.scene.isActive()) {
        this.startRound();
      }
    });
  }

  /** Squash-and-stretch for single arrivals and for the final celebration. */
  private pulseOctopus(strength: number, duration = 160): void {
    this.tweens.killTweensOf(this.octopusImage);
    this.octopusImage.setScale(this.octopusScale);
    this.tweens.add({
      targets: this.octopusImage,
      scale: this.octopusScale * strength,
      duration,
      yoyo: true,
      ease: 'Sine.easeInOut',
      onComplete: () => this.octopusImage.setScale(this.octopusScale)
    });
  }

  private showFeedback(message: string): void {
    this.feedbackText.setText(message);
    this.feedbackText.setAlpha(0);
    this.feedbackText.setScale(0.8);
    this.tweens.killTweensOf(this.feedbackText);
    this.tweens.add({
      targets: this.feedbackText,
      alpha: 1,
      scale: 1,
      duration: 220,
      ease: 'Back.easeOut',
      yoyo: true,
      hold: 700
    });
  }

  /** Speech is a bonus: it is skipped when muted or when no word exists. */
  private speakCount(count: number, language: LanguageCode): void {
    const key = spokenCountKey(count);
    if (key) {
      audio.speak(t(key, language), language);
    }
  }

  private slotFishScale(): number {
    return (this.slotSize / ART_BOX) * 0.8;
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(width: number, height: number): void {
    const insets = getSafeAreaInsets();
    const bounds = safeBounds(width, height, insets);

    drawOceanBackground(this.background, width, height, { sand: false });
    this.hud.layout(width, height, insets);

    const minSide = Math.min(width, height);
    const fontSize = Math.round(Phaser.Math.Clamp(minSide * 0.06, 18, 34));

    // Like the HUD's button size, the reserve below the pool is a fraction of the
    // short side so it lands correctly on every iPad and iPhone landscape size.
    const hudReserve = Phaser.Math.Clamp(minSide * 0.22, 86, 150);

    const playLeft = bounds.x + 12;
    const playWidth = Math.max(120, bounds.width - 24);
    const playTop = bounds.y + 4;
    const playBottom = Math.max(playTop + 140, height - insets.bottom - hudReserve);
    const playHeight = playBottom - playTop;

    // The prompt and the celebration message share one top band, so neither can
    // land on the octopus, the slot row or the pool.
    const promptBand = fontSize * 3;
    this.promptText.setFontSize(fontSize);
    this.promptText.setPosition(width / 2, playTop + fontSize * 0.75);
    this.feedbackText.setFontSize(fontSize);
    this.feedbackText.setPosition(width / 2, playTop + fontSize * 2.25);

    const gap = Math.max(8, playHeight * 0.04);
    const poolHeight = Phaser.Math.Clamp(playHeight * 0.32, 64, 200);
    const stageTop = playTop + promptBand;
    const stageHeight = Math.max(56, playHeight - promptBand - poolHeight - gap);
    const stageCenterY = stageTop + stageHeight / 2;

    // The octopus hosts the round, so it takes the left of the stage; the slot
    // row fills the rest.
    const octopusSize = Phaser.Math.Clamp(Math.min(stageHeight * 0.94, playWidth * 0.34), 56, 300);
    this.octopusScale = octopusSize / ART_BOX;
    this.octopusCenter = { x: playLeft + octopusSize / 2, y: stageCenterY };
    this.octopusImage.setPosition(this.octopusCenter.x, this.octopusCenter.y);
    if (!this.tweens.isTweening(this.octopusImage)) {
      this.octopusImage.setScale(this.octopusScale);
    }
    this.octopusHalo.setPosition(this.octopusCenter.x, this.octopusCenter.y);
    this.octopusHalo.setRadius(octopusSize * 0.54);
    this.octopusHalo.setStrokeStyle(Math.max(3, octopusSize * 0.035), 0xffffff, 0.5);

    const slotsLeft = this.octopusCenter.x + octopusSize / 2 + gap;
    const slotsWidth = Math.max(60, playLeft + playWidth - slotsLeft);
    this.slotArea = { centerX: slotsLeft + slotsWidth / 2, centerY: stageCenterY };
    // Sized for the largest possible target, so slots keep their size between
    // rounds and only their number changes.
    this.slotSize = Phaser.Math.Clamp(
      Math.min((slotsWidth / MAX_TARGET_COUNT) * 0.82, stageHeight * 0.72),
      36,
      132
    );

    const poolTop = stageTop + stageHeight + gap;
    this.poolArea = {
      left: playLeft,
      centerY: poolTop + poolHeight / 2,
      width: playWidth,
      height: poolHeight
    };

    this.layoutRound();
  }

  /** Places the current round's slots and pool fish; also used after a resize. */
  private layoutRound(): void {
    const round = this.round;
    if (!round) {
      return;
    }

    const count = round.targetCount;
    const slotGap = this.slotSize * 0.24;
    const rowWidth = count * this.slotSize + Math.max(0, count - 1) * slotGap;
    const rowLeft = this.slotArea.centerX - rowWidth / 2;
    this.slotPositions = this.slots.map((_, index) => ({
      x: rowLeft + this.slotSize / 2 + index * (this.slotSize + slotGap),
      y: this.slotArea.centerY
    }));

    const poolCount = Math.min(MAX_FISH, count + 1);
    const cellWidth = this.poolArea.width / MAX_FISH;
    const fishSize = Phaser.Math.Clamp(
      Math.min(cellWidth * 0.86, this.poolArea.height * 0.86),
      36,
      170
    );
    this.poolScale = fishSize / ART_BOX;
    const poolLeft = this.poolArea.left + (this.poolArea.width - cellWidth * poolCount) / 2;
    this.poolPositions = [];
    for (let index = 0; index < poolCount; index += 1) {
      this.poolPositions.push({
        x: poolLeft + cellWidth * (index + 0.5),
        y: this.poolArea.centerY
      });
    }

    this.applyPositions();
  }

  /** Re-applies the layout; a fish caught mid-swim simply snaps into its slot. */
  private applyPositions(): void {
    const placedScale = this.slotFishScale();

    this.slots.forEach((slot, index) => {
      const position = this.slotPositions[index];
      if (!position) {
        return;
      }
      slot.setRadius(this.slotSize / 2);
      slot.setStrokeStyle(Math.max(2, this.slotSize * 0.07), 0xffffff, 0.45);
      slot.setPosition(position.x, position.y);
    });

    this.fish.forEach((fish, index) => {
      if (fish.state === 'swimming') {
        this.tweens.killTweensOf(fish.image);
        fish.state = 'placed';
      }

      if (fish.state === 'placed') {
        const slot = this.slotPositions[fish.slotIndex];
        if (slot) {
          fish.image.setPosition(slot.x, slot.y);
          fish.image.setScale(placedScale);
        }
        return;
      }

      const pool = this.poolPositions[index];
      if (pool) {
        fish.image.setPosition(pool.x, pool.y);
        fish.image.setScale(this.poolScale);
      }
    });
  }

  private handleShutdown(): void {
    this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.tweens.killAll();
    for (const slot of this.slots) {
      slot.destroy();
    }
    this.slots.length = 0;
    for (const fish of this.fish) {
      fish.image.destroy();
    }
    this.fish.length = 0;
    this.background.destroy();
    this.octopusHalo.destroy();
    this.octopusImage.destroy();
    this.promptText.destroy();
    this.feedbackText.destroy();
    this.hud.destroy();
  }
}

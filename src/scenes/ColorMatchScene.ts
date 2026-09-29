import Phaser from 'phaser';
import { createColorRound, type ColorRound } from '../activities/colorMatch/round';
import { COLOR_IDS, colorFishKey, isColorId, type ColorId } from '../art/colors';
import { audio, currentLanguage, progressStore } from '../game/context';
import { Depth } from '../game/depth';
import { formatTemplate, t, type UiStringKey } from '../localization';
import { drawOceanBackground } from '../reef/background';
import { burstSparkles } from '../ui/effects';
import { Hud } from '../ui/Hud';
import { getSafeAreaInsets, safeBounds } from '../ui/safeArea';
import { labelStyle } from '../ui/textStyle';
import { hudLabels, toggleMute } from './hudHelpers';
import { SceneKeys } from './keys';

const FISH_ART_BOX = 256;
const MAX_CHOICES = 3;
const ROUND_DELAY_MS = 1500;

const COLOR_LABEL_KEYS: Record<ColorId, UiStringKey> = {
  red: 'colorRed',
  blue: 'colorBlue',
  yellow: 'colorYellow',
  green: 'colorGreen'
};

interface ColorChoiceSlot {
  image: Phaser.GameObjects.Image;
  halo: Phaser.GameObjects.Arc;
  colorId: ColorId;
  layoutScale: number;
}

/**
 * Color Match: "Find the red fish!".
 *
 * The target is shown as a large fish of that colour and, when audio is
 * available, the colour word is spoken. Colours may repeat between choices, so
 * more than one visible fish can be correct. Choosing another colour gets a
 * gentle wiggle and a soft sound, never a penalty, and the child can retry
 * immediately.
 */
export class ColorMatchScene extends Phaser.Scene {
  private background!: Phaser.GameObjects.Graphics;

  private hud!: Hud;

  private promptImage!: Phaser.GameObjects.Image;

  private promptHalo!: Phaser.GameObjects.Arc;

  private promptText!: Phaser.GameObjects.Text;

  private feedbackText!: Phaser.GameObjects.Text;

  private readonly choices: ColorChoiceSlot[] = [];

  private round: ColorRound | null = null;

  private roundToken = 0;

  private promptCenter = { x: 0, y: 0 };

  private promptSize = 120;

  private choiceArea = { x: 0, y: 0, width: 0, height: 0 };

  private choiceScale = 1;

  constructor() {
    super(SceneKeys.colorMatch);
  }

  create(): void {
    this.background = this.add.graphics().setDepth(Depth.background);

    this.promptHalo = this.add
      .circle(0, 0, 80, 0xffffff, 0.14)
      .setStrokeStyle(6, 0xffffff, 0.5)
      .setDepth(Depth.reef);

    this.promptImage = this.add.image(0, 0, colorFishKey(COLOR_IDS[0])).setDepth(Depth.creatures);

    this.promptText = this.add
      .text(0, 0, '', labelStyle({ size: 28 }))
      .setOrigin(0.5)
      .setDepth(Depth.hud);
    this.feedbackText = this.add
      .text(0, 0, '', labelStyle({ size: 28, color: '#ffe9a8' }))
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(Depth.overlay);

    this.createChoices();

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

  /**
   * Choice slots are created once and reconfigured per round: a slot owns its
   * colour, so a round showing two red fish simply points both at the same
   * texture.
   */
  private createChoices(): void {
    for (let index = 0; index < MAX_CHOICES; index += 1) {
      const halo = this.add
        .circle(0, 0, 60, 0xffffff, 0.1)
        .setStrokeStyle(4, 0xffffff, 0.32)
        .setDepth(Depth.reef)
        .setVisible(false);
      const image = this.add
        .image(0, 0, colorFishKey(COLOR_IDS[0]))
        .setDepth(Depth.creatures)
        .setVisible(false);
      const slot: ColorChoiceSlot = { image, halo, colorId: COLOR_IDS[0], layoutScale: 1 };
      image.on('pointerdown', () => this.handleChoice(slot));
      this.choices.push(slot);
    }
  }

  private startRound(): void {
    const round = createColorRound(COLOR_IDS, this.choiceCount());
    const targetColorId = round?.targetColorId;
    if (!round || !targetColorId || !isColorId(targetColorId)) {
      this.round = null;
      return;
    }

    this.round = round;
    this.roundToken += 1;

    const language = currentLanguage();
    const colorWord = t(COLOR_LABEL_KEYS[targetColorId], language);

    this.promptImage.setTexture(colorFishKey(targetColorId));
    this.promptText.setText(formatTemplate(t('colorPrompt', language), { color: colorWord }));
    this.animatePrompt();
    audio.speak(colorWord, language);

    for (const slot of this.choices) {
      this.setSlotVisible(slot, false);
    }
    round.choiceIds.forEach((id, index) => {
      const slot = this.choices[index];
      if (!slot || !isColorId(id)) {
        return;
      }
      slot.colorId = id;
      slot.image.setTexture(colorFishKey(id));
      this.setSlotVisible(slot, true);
    });
    this.layoutChoices();
  }

  private setSlotVisible(slot: ColorChoiceSlot, visible: boolean): void {
    slot.image.setVisible(visible);
    slot.halo.setVisible(visible);
    if (visible) {
      // The whole art box is the hit area, which is larger than the visible fish
      // and still cannot overlap a neighbouring slot.
      slot.image.setInteractive(
        new Phaser.Geom.Rectangle(0, 0, FISH_ART_BOX, FISH_ART_BOX),
        Phaser.Geom.Rectangle.Contains
      );
    } else {
      slot.image.disableInteractive();
    }
  }

  private handleChoice(slot: ColorChoiceSlot): void {
    audio.unlock();
    const round = this.round;
    if (!round) {
      return;
    }

    const language = currentLanguage();

    if (slot.colorId === round.targetColorId) {
      const token = ++this.roundToken;
      this.round = null;
      audio.play('success');
      this.celebrateChoice(slot);
      burstSparkles(this, slot.image.x, slot.image.y, 10, {
        tint: 0xfff2b0,
        spread: FISH_ART_BOX * this.choiceScale,
        depth: Depth.overlay
      });
      this.animatePromptCelebration();
      this.showFeedback(t('wellDone', language));
      this.time.delayedCall(ROUND_DELAY_MS, () => {
        if (token === this.roundToken && this.scene.isActive()) {
          this.startRound();
        }
      });
      return;
    }

    // Wrong colour: gentle and neutral, with an immediate chance to try again.
    audio.play('soft');
    this.wiggleChoice(slot);
    audio.speak(t('tryAnotherOne', language), language);
  }

  private choiceCount(): number {
    return Math.min(this.scale.width, this.scale.height) >= 420 ? 3 : 2;
  }

  private wiggleChoice(slot: ColorChoiceSlot): void {
    this.tweens.killTweensOf(slot.image);
    slot.image.setScale(slot.layoutScale);
    this.tweens.add({
      targets: slot.image,
      angle: { from: -5, to: 5 },
      duration: 90,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeInOut',
      onComplete: () => slot.image.setAngle(0)
    });
  }

  private celebrateChoice(slot: ColorChoiceSlot): void {
    this.tweens.killTweensOf(slot.image);
    slot.image.setScale(slot.layoutScale);
    this.tweens.add({
      targets: slot.image,
      scale: slot.layoutScale * 1.14,
      duration: 220,
      yoyo: true,
      ease: 'Back.easeOut',
      onComplete: () => slot.image.setScale(slot.layoutScale)
    });
  }

  private animatePrompt(): void {
    this.tweens.killTweensOf(this.promptImage);
    this.promptImage.setScale((this.promptSize / FISH_ART_BOX) * 0.9);
    this.tweens.add({
      targets: this.promptImage,
      scale: this.promptSize / FISH_ART_BOX,
      duration: 320,
      ease: 'Back.easeOut'
    });
  }

  private animatePromptCelebration(): void {
    this.tweens.killTweensOf(this.promptImage);
    this.tweens.add({
      targets: this.promptImage,
      scale: (this.promptSize / FISH_ART_BOX) * 1.18,
      angle: { from: -6, to: 6 },
      duration: 180,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.promptImage.setAngle(0);
        this.promptImage.setScale(this.promptSize / FISH_ART_BOX);
      }
    });
    burstSparkles(this, this.promptCenter.x, this.promptCenter.y, 8, {
      tint: 0xfff2b0,
      spread: this.promptSize,
      depth: Depth.overlay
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

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(width: number, height: number): void {
    const insets = getSafeAreaInsets();
    const bounds = safeBounds(width, height, insets);

    drawOceanBackground(this.background, width, height, { sand: false });
    this.hud.layout(width, height, insets);

    this.promptSize = Phaser.Math.Clamp(Math.min(width, height) * 0.26, 84, 180);
    this.promptCenter = {
      x: width / 2,
      y: insets.top + this.promptSize * 0.55 + 14
    };

    const promptScale = this.promptSize / FISH_ART_BOX;
    this.promptImage.setPosition(this.promptCenter.x, this.promptCenter.y);
    if (!this.tweens.isTweening(this.promptImage)) {
      this.promptImage.setScale(promptScale);
    }
    this.promptHalo.setPosition(this.promptCenter.x, this.promptCenter.y);
    this.promptHalo.setRadius(this.promptSize * 0.56);
    this.promptHalo.setStrokeStyle(Math.max(3, this.promptSize * 0.035), 0xffffff, 0.5);

    const promptTextY = this.promptCenter.y + this.promptSize * 0.62 + 6;
    this.promptText.setPosition(width / 2, promptTextY);
    this.promptText.setFontSize(
      Math.round(Phaser.Math.Clamp(Math.min(width, height) * 0.06, 18, 34))
    );

    this.feedbackText.setPosition(width / 2, promptTextY + this.promptSize * 0.42);
    this.feedbackText.setFontSize(
      Math.round(Phaser.Math.Clamp(Math.min(width, height) * 0.06, 18, 36))
    );

    this.choiceArea = {
      x: bounds.x + 14,
      y: promptTextY + this.promptSize * 0.3,
      width: Math.max(80, bounds.width - 28),
      height: Math.max(80, bounds.y + bounds.height - (promptTextY + this.promptSize * 0.3) - 14)
    };

    this.layoutChoices();
  }

  private layoutChoices(): void {
    const round = this.round;
    if (!round) {
      return;
    }

    const columns = Math.max(1, round.choiceIds.length);
    const cellWidth = this.choiceArea.width / columns;
    const scale = Math.min(cellWidth / FISH_ART_BOX, this.choiceArea.height / FISH_ART_BOX) * 0.9;
    this.choiceScale = scale;

    for (let index = 0; index < round.choiceIds.length; index += 1) {
      const slot = this.choices[index];
      if (!slot) {
        continue;
      }
      const x = this.choiceArea.x + cellWidth * (index + 0.5);
      const y = this.choiceArea.y + this.choiceArea.height / 2;
      slot.layoutScale = scale;
      slot.image.setPosition(x, y);
      slot.image.setScale(scale);
      slot.halo.setPosition(x, y);
      slot.halo.setRadius(FISH_ART_BOX * 0.55 * scale);
      slot.halo.setStrokeStyle(Math.max(2, FISH_ART_BOX * 0.025 * scale), 0xffffff, 0.32);
    }
  }

  private handleShutdown(): void {
    this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.tweens.killAll();
    for (const slot of this.choices) {
      slot.image.destroy();
      slot.halo.destroy();
    }
    this.choices.length = 0;
    this.hud.destroy();
  }
}

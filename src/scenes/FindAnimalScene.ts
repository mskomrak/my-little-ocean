import Phaser from 'phaser';
import { createRound, isCorrectChoice, type FindAnimalRound } from '../activities/findAnimal/round';
import {
  ANIMALS,
  animalIds,
  getAnimal,
  getAnimalName,
  getAnimalVoiceText
} from '../animals/registry';
import { TextureKeys } from '../art/keys';
import { audio, currentLanguage, progressStore } from '../game/context';
import { Depth } from '../game/depth';
import { formatTemplate, t } from '../localization';
import { drawOceanBackground } from '../reef/background';
import { AnimalCard } from '../ui/AnimalCard';
import { burstSparkles } from '../ui/effects';
import { Hud } from '../ui/Hud';
import { getSafeAreaInsets, safeBounds } from '../ui/safeArea';
import { labelStyle } from '../ui/textStyle';
import { hudLabels, toggleMute } from './hudHelpers';
import { SceneKeys } from './keys';

const CARD_REFERENCE_SIZE = 240;
const ROUND_DELAY_MS = 1500;

/**
 * Find an Animal: the first educational activity.
 *
 * The target is shown as a large picture and, when audio is available, spoken.
 * Choosing a different animal gets a gentle wiggle and a soft sound, never a
 * penalty, and the child can retry immediately.
 */
export class FindAnimalScene extends Phaser.Scene {
  private background!: Phaser.GameObjects.Graphics;

  private hud!: Hud;

  private promptImage!: Phaser.GameObjects.Image;

  private promptHalo!: Phaser.GameObjects.Arc;

  private promptText!: Phaser.GameObjects.Text;

  private feedbackText!: Phaser.GameObjects.Text;

  private readonly cards = new Map<string, AnimalCard>();

  private round: FindAnimalRound | null = null;

  private roundToken = 0;

  private promptCenter = { x: 0, y: 0 };

  private promptSize = 120;

  private choiceArea = { x: 0, y: 0, width: 0, height: 0 };

  private choiceScale = 1;

  constructor() {
    super(SceneKeys.findAnimal);
  }

  create(): void {
    this.background = this.add.graphics().setDepth(Depth.background);

    this.promptHalo = this.add
      .circle(0, 0, 80, 0xffffff, 0.14)
      .setStrokeStyle(6, 0xffffff, 0.5)
      .setDepth(Depth.reef);

    this.promptImage = this.add.image(0, 0, TextureKeys.playerFish).setDepth(Depth.creatures);

    this.promptText = this.add
      .text(0, 0, '', labelStyle({ size: 28 }))
      .setOrigin(0.5)
      .setDepth(Depth.hud);
    this.feedbackText = this.add
      .text(0, 0, '', labelStyle({ size: 28, color: '#ffe9a8' }))
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(Depth.overlay);

    this.createCards();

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

  private createCards(): void {
    for (const definition of ANIMALS) {
      const card = new AnimalCard(this, {
        definition,
        discovered: true,
        showName: false,
        referenceSize: CARD_REFERENCE_SIZE,
        onPress: (pressed) => this.handleChoice(pressed)
      });
      card.setVisible(false);
      this.cards.set(definition.id, card);
    }
  }

  private startRound(): void {
    const round = createRound(animalIds(), this.choiceCount());
    this.round = round;
    if (!round) {
      return;
    }

    this.roundToken += 1;

    const language = currentLanguage();
    const target = getAnimal(round.targetId);
    if (!target) {
      return;
    }

    this.promptImage.setTexture(target.spriteKey);
    this.promptText.setText(
      formatTemplate(t('findPrompt', language), { animal: getAnimalName(target, language) })
    );
    this.animatePrompt();
    audio.speak(getAnimalVoiceText(target, language), language);

    for (const card of this.cards.values()) {
      card.setVisible(false);
    }
    for (const id of round.choiceIds) {
      this.cards.get(id)?.setVisible(true);
    }

    this.layoutChoices();
  }

  private handleChoice(card: AnimalCard): void {
    audio.unlock();
    const round = this.round;
    if (!round) {
      return;
    }

    const language = currentLanguage();

    if (isCorrectChoice(round, card.definition.id)) {
      const token = ++this.roundToken;
      this.round = null;
      audio.play('success');
      card.celebrate();
      burstSparkles(this, card.container.x, card.container.y, 10, {
        tint: 0xfff2b0,
        spread: CARD_REFERENCE_SIZE * this.choiceScale,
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

    // Wrong choice: gentle and neutral, with an immediate chance to try again.
    audio.play('soft');
    card.wiggle();
    audio.speak(t('tryAnotherOne', language), language);
  }

  private choiceCount(): number {
    return Math.min(this.scale.width, this.scale.height) >= 420 ? 3 : 2;
  }

  private animatePrompt(): void {
    this.tweens.killTweensOf(this.promptImage);
    this.promptImage.setScale((this.promptSize / 256) * 0.9);
    this.tweens.add({
      targets: this.promptImage,
      scale: this.promptSize / 256,
      duration: 320,
      ease: 'Back.easeOut'
    });
  }

  private animatePromptCelebration(): void {
    this.tweens.killTweensOf(this.promptImage);
    this.tweens.add({
      targets: this.promptImage,
      scale: (this.promptSize / 256) * 1.18,
      angle: { from: -6, to: 6 },
      duration: 180,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.promptImage.setAngle(0);
        this.promptImage.setScale(this.promptSize / 256);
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

    const promptScale = this.promptSize / 256;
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

    const ids = round.choiceIds;
    const columns = ids.length;
    const cellWidth = this.choiceArea.width / columns;
    const scale =
      Math.min(cellWidth / CARD_REFERENCE_SIZE, this.choiceArea.height / CARD_REFERENCE_SIZE) * 0.9;
    this.choiceScale = scale;

    ids.forEach((id, index) => {
      const card = this.cards.get(id);
      if (!card) {
        return;
      }
      card.setPosition(
        this.choiceArea.x + cellWidth * (index + 0.5),
        this.choiceArea.y + this.choiceArea.height / 2
      );
      card.setLayoutScale(scale);
    });
  }

  private handleShutdown(): void {
    this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.tweens.killAll();
    for (const card of this.cards.values()) {
      card.destroy();
    }
    this.cards.clear();
    this.hud.destroy();
  }
}

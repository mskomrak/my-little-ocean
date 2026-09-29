import Phaser from 'phaser';
import { ANIMALS, getAnimalName, getAnimalVoiceText } from '../animals/registry';
import { audio, currentLanguage, progressStore } from '../game/context';
import { Depth } from '../game/depth';
import { t } from '../localization';
import { AnimalCard } from '../ui/AnimalCard';
import { Hud } from '../ui/Hud';
import { drawOceanBackground } from '../reef/background';
import { getSafeAreaInsets, safeBounds } from '../ui/safeArea';
import { labelStyle } from '../ui/textStyle';
import { hudLabels, toggleMute } from './hudHelpers';
import { SceneKeys } from './keys';

const CARD_REFERENCE_SIZE = 240;

/**
 * My Animals: a picture-only collection that needs no reading to navigate.
 * Discovered animals animate when touched; undiscovered ones wiggle gently.
 */
export class CollectionScene extends Phaser.Scene {
  private background!: Phaser.GameObjects.Graphics;

  private title!: Phaser.GameObjects.Text;

  private hud!: Hud;

  private cards: AnimalCard[] = [];

  private headerHeight = 60;

  constructor() {
    super(SceneKeys.collection);
  }

  create(): void {
    this.background = this.add.graphics().setDepth(Depth.background);
    this.title = this.add
      .text(0, 0, t('animals', currentLanguage()), labelStyle({ size: 38 }))
      .setOrigin(0.5)
      .setDepth(Depth.hud);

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
  }

  private createCards(): void {
    const language = currentLanguage();
    this.cards = ANIMALS.map((definition) => {
      const discovered = progressStore.isDiscovered(definition.id);
      const card = new AnimalCard(this, {
        definition,
        discovered,
        referenceSize: CARD_REFERENCE_SIZE,
        onPress: (pressed) => this.handleCardPress(pressed)
      });
      card.setName(getAnimalName(definition, language));
      return card;
    });
  }

  private handleCardPress(card: AnimalCard): void {
    audio.unlock();
    const language = currentLanguage();

    if (!card.discovered) {
      // Undiscovered friends wiggle playfully; nothing is ever "wrong".
      card.wiggle();
      audio.play('soft');
      return;
    }

    card.celebrate();
    audio.play('success');
    audio.speak(getAnimalVoiceText(card.definition, language), language);
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(width: number, height: number): void {
    const insets = getSafeAreaInsets();
    const bounds = safeBounds(width, height, insets);

    drawOceanBackground(this.background, width, height, { sand: false });

    this.headerHeight = Phaser.Math.Clamp(Math.min(width, height) * 0.16, 52, 96);
    this.title.setPosition(width / 2, insets.top + this.headerHeight * 0.5);
    this.title.setFontSize(Math.round(Phaser.Math.Clamp(Math.min(width, height) * 0.07, 24, 44)));

    this.hud.layout(width, height, insets);

    const area = {
      x: bounds.x + 14,
      y: bounds.y + this.headerHeight,
      width: Math.max(80, bounds.width - 28),
      height: Math.max(80, bounds.height - this.headerHeight - 16)
    };

    this.layoutGrid(area);
  }

  private layoutGrid(area: { x: number; y: number; width: number; height: number }): void {
    const columns = 3;
    const rows = Math.ceil(this.cards.length / columns);
    const cellWidth = area.width / columns;
    const cellHeight = area.height / rows;
    const scale =
      Math.min(cellWidth / CARD_REFERENCE_SIZE, cellHeight / CARD_REFERENCE_SIZE) * 0.92;

    this.cards.forEach((card, index) => {
      const row = Math.floor(index / columns);
      const column = index % columns;
      const itemsInRow = Math.min(columns, this.cards.length - row * columns);
      const rowWidth = itemsInRow * cellWidth;
      const startX = area.x + (area.width - rowWidth) / 2 + cellWidth / 2;
      card.setPosition(startX + column * cellWidth, area.y + row * cellHeight + cellHeight / 2);
      card.setLayoutScale(scale);
    });
  }

  private handleShutdown(): void {
    this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.tweens.killAll();
    for (const card of this.cards) {
      card.destroy();
    }
    this.cards = [];
    this.hud.destroy();
  }
}

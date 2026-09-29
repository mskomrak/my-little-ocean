import Phaser from 'phaser';
import { pickBubbleReveal } from '../activities/bubblePop/content';
import { animalIds, getAnimal, getAnimalVoiceText } from '../animals/registry';
import { TextureKeys } from '../art/keys';
import { Bubble } from '../entities/Bubble';
import { audio, currentLanguage, progressStore } from '../game/context';
import { Depth } from '../game/depth';
import { InteractionSystem } from '../interaction/InteractionSystem';
import { drawOceanBackground } from '../reef/background';
import { burstSparkles, popRing } from '../ui/effects';
import { Hud } from '../ui/Hud';
import { getSafeAreaInsets, safeBounds } from '../ui/safeArea';
import { hudLabels, toggleMute } from './hudHelpers';
import { SceneKeys } from './keys';

const MAX_BUBBLES = 16;
const SPAWN_INTERVAL_MS = 900;
const SPEAK_CHANCE = 0.35;

/**
 * Bubble Pop: a standalone sensory toy. No score, no timer, no failure.
 */
export class BubblePopScene extends Phaser.Scene {
  private background!: Phaser.GameObjects.Graphics;

  private hud!: Hud;

  private interaction!: InteractionSystem;

  private bubbles: Bubble[] = [];

  private spawnEvent?: Phaser.Time.TimerEvent;

  private playBounds = { x: 0, y: 0, width: 0, height: 0 };

  private topLimit = 0;

  private bubbleScale = 1;

  constructor() {
    super(SceneKeys.bubblePop);
  }

  create(): void {
    this.interaction = new InteractionSystem();
    this.background = this.add.graphics().setDepth(Depth.background);

    this.hud = new Hud(this, {
      labels: hudLabels(currentLanguage()),
      onBack: () => this.scene.start(SceneKeys.reef),
      onToggleMute: () => toggleMute(this.hud),
      onPressFeedback: () => audio.play('button')
    });
    this.hud.setMuted(progressStore.settings.muted);

    this.input.on(Phaser.Input.Events.POINTER_DOWN, this.handlePointerDown, this);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);

    this.layout(this.scale.width, this.scale.height);

    for (let i = 0; i < 5; i += 1) {
      this.spawnBubble(true);
    }

    this.spawnEvent = this.time.addEvent({
      delay: SPAWN_INTERVAL_MS,
      loop: true,
      callback: () => this.spawnBubble(false)
    });
  }

  override update(time: number, delta: number): void {
    const alive: Bubble[] = [];
    for (const bubble of this.bubbles) {
      if (bubble.update(delta, time, this.topLimit)) {
        alive.push(bubble);
      } else {
        this.interaction.remove(bubble);
        bubble.destroy();
      }
    }
    this.bubbles = alive;
  }

  private spawnBubble(seed: boolean): void {
    if (this.bubbles.length >= MAX_BUBBLES || this.playBounds.width <= 0) {
      return;
    }

    const inset = 40 * this.bubbleScale;
    const x = Phaser.Math.Between(
      this.playBounds.x + inset,
      this.playBounds.x + this.playBounds.width - inset
    );
    const y = seed
      ? Phaser.Math.Between(
          Math.round(this.scale.height * 0.35),
          Math.round(this.scale.height + 40)
        )
      : this.scale.height + 60;

    const reveal = pickBubbleReveal({ animalIds: animalIds() });
    const bubble = new Bubble(this, x, y, reveal, {
      scale: this.bubbleScale * (0.6 + Math.random() * 0.5),
      riseSpeed: this.scale.height * (0.1 + Math.random() * 0.08)
    });
    bubble.onPop = (popped) => this.handlePop(popped);
    this.bubbles.push(bubble);
    this.interaction.add(bubble);
  }

  private handlePop(bubble: Bubble): void {
    audio.unlock();
    audio.play('pop');

    const radius = Math.max(bubble.image.displayWidth, bubble.image.displayHeight) * 0.5;
    popRing(this, bubble.x, bubble.y, radius, { tint: 0xdff3ff });
    burstSparkles(this, bubble.x, bubble.y, 4, { tint: 0xffffff, spread: 70 });
    this.revealContent(bubble);

    this.interaction.remove(bubble);
    this.bubbles = this.bubbles.filter((candidate) => candidate !== bubble);
    bubble.destroy();
  }

  private revealContent(bubble: Bubble): void {
    const reveal = bubble.reveal;
    if (reveal.kind === 'empty') {
      return;
    }

    const language = currentLanguage();
    const animal = reveal.kind === 'animal' ? getAnimal(reveal.id) : undefined;
    const texture =
      reveal.kind === 'animal'
        ? animal?.spriteKey
        : reveal.object === 'shell'
          ? TextureKeys.shell
          : TextureKeys.starfish;

    if (!texture) {
      return;
    }

    const image = this.add
      .image(bubble.x, bubble.y, texture)
      .setDepth(Depth.overlay)
      .setScale(this.bubbleScale * 0.2);

    const targetScale = reveal.kind === 'animal' ? this.bubbleScale * 1.05 : this.bubbleScale * 1.3;

    this.tweens.add({
      targets: image,
      scale: targetScale,
      duration: 260,
      ease: 'Back.easeOut'
    });
    this.tweens.add({
      targets: image,
      y: bubble.y - 100 * this.bubbleScale,
      alpha: 0,
      delay: 420,
      duration: 620,
      ease: 'Sine.easeOut',
      onComplete: () => image.destroy()
    });

    burstSparkles(this, bubble.x, bubble.y, 6, {
      tint: 0xfff2b0,
      spread: 120,
      depth: Depth.overlay
    });

    // A revealed animal may say its name, but only occasionally: repeated voice
    // during rapid popping quickly becomes tiring.
    if (animal && Math.random() < SPEAK_CHANCE) {
      audio.speak(getAnimalVoiceText(animal, language), language);
    }
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    audio.unlock();
    if (this.hud.hitTest(pointer.x, pointer.y)) {
      return;
    }
    // Popping is immediate and idempotent, so repeated taps are always safe.
    this.interaction.interactAt(pointer.x, pointer.y);
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(width: number, height: number): void {
    const insets = getSafeAreaInsets();
    const bounds = safeBounds(width, height, insets);

    drawOceanBackground(this.background, width, height);

    this.hud.layout(width, height, insets);
    this.playBounds = bounds;
    this.topLimit = insets.top + 8;
    this.bubbleScale = Phaser.Math.Clamp(Math.min(width, height) / 700, 0.7, 1.3);
  }

  private handleShutdown(): void {
    this.input.off(Phaser.Input.Events.POINTER_DOWN, this.handlePointerDown, this);
    this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.spawnEvent?.remove();
    this.spawnEvent = undefined;
    this.tweens.killAll();
    this.interaction.clear();
    for (const bubble of this.bubbles) {
      bubble.destroy();
    }
    this.bubbles = [];
    this.hud.destroy();
  }
}

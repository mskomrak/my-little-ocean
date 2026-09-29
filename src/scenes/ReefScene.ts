import Phaser from 'phaser';
import { getAnimalName, getAnimalVoiceText, ANIMALS } from '../animals/registry';
import type { AnimalId } from '../animals/types';
import { Animal } from '../entities/Animal';
import { PlayerFish } from '../entities/PlayerFish';
import { audio, currentLanguage, progressStore } from '../game/context';
import { Depth } from '../game/depth';
import { InteractionSystem } from '../interaction/InteractionSystem';
import {
  cornerZoneSize,
  cornerZones,
  ParentGesture,
  type ParentGestureSnapshot
} from '../interaction/parentGesture';
import { t } from '../localization';
import { ReefDecor } from '../reef/ReefDecor';
import { DiscoveryCelebration } from '../ui/DiscoveryCelebration';
import { Hud } from '../ui/Hud';
import { drawProgressRing } from '../ui/progressRing';
import { getSafeAreaInsets, safeBounds } from '../ui/safeArea';
import { hudLabels, toggleMute } from './hudHelpers';
import { SceneKeys } from './keys';

interface Placement {
  x: number;
  y: number;
}

/** Relative positions chosen so the reef feels populated on any landscape size. */
const ANIMAL_PLACEMENTS: Record<AnimalId, Placement> = {
  clownfish: { x: 0.3, y: 0.34 },
  octopus: { x: 0.7, y: 0.3 },
  crab: { x: 0.44, y: 0.8 },
  turtle: { x: 0.17, y: 0.62 },
  pufferfish: { x: 0.83, y: 0.56 },
  bluetang: { x: 0.5, y: 0.26 }
};

/**
 * The reef: the child's fish, five touchable animals, discovery and the entry
 * points to the activities.
 */
export class ReefScene extends Phaser.Scene {
  private decor!: ReefDecor;

  private player!: PlayerFish;

  private animals: Animal[] = [];

  private interaction!: InteractionSystem;

  private hud!: Hud;

  private celebration!: DiscoveryCelebration;

  private parentGesture!: ParentGesture;

  private leftRing!: Phaser.GameObjects.Graphics;

  private rightRing!: Phaser.GameObjects.Graphics;

  private ringRadius = 24;

  private ringLeft = { x: 0, y: 0 };

  private ringRight = { x: 0, y: 0 };

  private ringsDrawn = false;

  private readonly gesturePointers = new Set<number>();

  private activePointerId: number | null = null;

  private armedPointer: { id: number; x: number; y: number } | null = null;

  constructor() {
    super(SceneKeys.reef);
  }

  create(): void {
    this.interaction = new InteractionSystem();
    this.decor = new ReefDecor(this);
    this.celebration = new DiscoveryCelebration(this);
    this.leftRing = this.add.graphics().setDepth(Depth.overlay);
    this.rightRing = this.add.graphics().setDepth(Depth.overlay);
    this.parentGesture = new ParentGesture(cornerZones(this.scale.width, this.scale.height));
    this.createAnimals();
    this.player = new PlayerFish(this, this.scale.width / 2, this.scale.height / 2, {
      x: 0,
      y: 0,
      width: this.scale.width,
      height: this.scale.height
    });
    this.createHud();
    this.registerInput();
    this.layout(this.scale.width, this.scale.height);
  }

  override update(time: number, delta: number): void {
    this.decor.update(time, delta);
    this.player.update(delta, time);
    for (const animal of this.animals) {
      animal.update(time, this.player.x);
    }

    const snapshot = this.parentGesture.update(time);
    this.renderCornerRings(snapshot);
    if (snapshot.completed) {
      this.openSettings();
    }
  }

  private createAnimals(): void {
    this.animals = ANIMALS.map((definition) => {
      const animal = new Animal(this, definition, 0, 0);
      animal.onInteract = (touched) => this.handleAnimalInteract(touched);
      this.interaction.add(animal);
      return animal;
    });
  }

  private createHud(): void {
    const language = currentLanguage();
    this.hud = new Hud(this, {
      labels: hudLabels(language),
      onCollection: () => this.openScene(SceneKeys.collection),
      onBubbles: () => this.openScene(SceneKeys.bubblePop),
      onFind: () => this.openScene(SceneKeys.findAnimal),
      onColorMatch: () => this.openScene(SceneKeys.colorMatch),
      onCounting: () => this.openScene(SceneKeys.counting),
      onToggleMute: () => toggleMute(this.hud),
      onPressFeedback: () => audio.play('button')
    });
    this.hud.setMuted(progressStore.settings.muted);
  }

  private registerInput(): void {
    this.input.on(Phaser.Input.Events.POINTER_DOWN, this.handlePointerDown, this);
    this.input.on(Phaser.Input.Events.POINTER_MOVE, this.handlePointerMove, this);
    this.input.on(Phaser.Input.Events.POINTER_UP, this.handlePointerUp, this);
    this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.handlePointerUp, this);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.events.on(Phaser.Scenes.Events.RESUME, this.handleResume, this);
    window.addEventListener('blur', this.handleBlur);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);
  }

  private readonly handleBlur = (): void => {
    this.activePointerId = null;
    this.armedPointer = null;
    this.resetParentGesture();
    this.player?.stopFollow();
  };

  /**
   * Returning from settings: drop any half-finished gesture and pick up
   * settings (language, mute) that a parent may have changed.
   */
  private readonly handleResume = (): void => {
    this.activePointerId = null;
    this.armedPointer = null;
    this.resetParentGesture();
    this.hud.setLabels(hudLabels(currentLanguage()));
    this.hud.setMuted(progressStore.settings.muted);
  };

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    audio.unlock();

    this.parentGesture.press(pointer.id, pointer.x, pointer.y, this.time.now);
    if (this.parentGesture.isCaptured(pointer.id)) {
      // Corner presses belong to the parent gate, never to the world.
      this.gesturePointers.add(pointer.id);
      this.activePointerId = null;
      this.armedPointer = null;
      return;
    }

    if (this.hud.hitTest(pointer.x, pointer.y)) {
      this.activePointerId = null;
      this.armedPointer = null;
      return;
    }

    const target = this.interaction.interactAt(pointer.x, pointer.y);
    if (target) {
      // Tapping an animal reacts immediately. Holding and dragging from there
      // still starts swimming, which is more forgiving for small hands.
      this.activePointerId = null;
      this.armedPointer = { id: pointer.id, x: pointer.x, y: pointer.y };
      return;
    }

    this.armedPointer = null;
    this.activePointerId = pointer.id;
    this.player.startFollow(pointer.x, pointer.y);
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    this.parentGesture.move(pointer.id, pointer.x, pointer.y);
    if (this.gesturePointers.has(pointer.id)) {
      return;
    }

    const armed = this.armedPointer;
    if (armed && pointer.id === armed.id) {
      if (Math.hypot(pointer.x - armed.x, pointer.y - armed.y) > 16) {
        this.armedPointer = null;
        this.activePointerId = pointer.id;
        this.player.startFollow(pointer.x, pointer.y);
      }
      return;
    }

    if (pointer.id === this.activePointerId) {
      this.player.moveFollow(pointer.x, pointer.y);
    }
  }

  private handlePointerUp(pointer: Phaser.Input.Pointer): void {
    this.parentGesture.release(pointer.id);
    if (this.gesturePointers.delete(pointer.id)) {
      return;
    }

    if (pointer.id === this.activePointerId) {
      this.activePointerId = null;
      this.player.stopFollow();
    }
    if (this.armedPointer && pointer.id === this.armedPointer.id) {
      this.armedPointer = null;
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private handleAnimalInteract(animal: Animal): void {
    audio.play('interact');

    const definition = animal.definition;
    if (!definition.discovery.enabled) {
      return;
    }

    const language = currentLanguage();
    if (!progressStore.discover(definition.id)) {
      return;
    }

    audio.play('discover');
    audio.speak(getAnimalVoiceText(definition, language), language);
    this.celebration.show(
      definition,
      t('newFriend', language),
      getAnimalName(definition, language)
    );
  }

  private layout(width: number, height: number): void {
    const insets = getSafeAreaInsets();
    const bounds = safeBounds(width, height, insets);
    const hudReserve = Phaser.Math.Clamp(Math.min(width, height) * 0.18, 70, 130);

    const play = {
      x: bounds.x,
      y: bounds.y,
      width: bounds.width,
      height: Math.max(140, bounds.height - hudReserve)
    };

    const corner = cornerZoneSize(width, height);
    this.parentGesture.setZones(cornerZones(width, height));
    this.ringRadius = corner * 0.24;
    const inset = corner * 0.6;
    this.ringLeft = {
      x: Math.max(inset, insets.left + corner * 0.35),
      y: Math.max(inset, insets.top + corner * 0.35)
    };
    this.ringRight = {
      x: width - Math.max(inset, insets.right + corner * 0.35),
      y: this.ringLeft.y
    };
    this.renderCornerRings({ progress: 0, completed: false, held: { left: false, right: false } });

    this.decor.layout(width, height, insets);
    this.hud.layout(width, height, insets);
    this.celebration.layout(width, height, insets);

    for (const animal of this.animals) {
      const placement = ANIMAL_PLACEMENTS[animal.definition.id];
      const margin = animal.radius * 0.6;
      animal.setAnchor(
        Phaser.Math.Clamp(
          play.x + play.width * placement.x,
          play.x + margin,
          play.x + play.width - margin
        ),
        Phaser.Math.Clamp(
          play.y + play.height * placement.y,
          play.y + margin,
          play.y + play.height - margin
        )
      );
    }

    this.player.setBounds(play);
  }

  private openScene(key: string): void {
    audio.unlock();
    this.scene.start(key);
  }

  private openSettings(): void {
    this.resetParentGesture();
    audio.play('soft');
    this.scene.launch(SceneKeys.settings);
    this.scene.pause();
  }

  /** Clears any half-finished corner hold and its feedback rings. */
  private resetParentGesture(): void {
    this.parentGesture.cancel();
    this.gesturePointers.clear();
    this.renderCornerRings({ progress: 0, completed: false, held: { left: false, right: false } });
  }

  private renderCornerRings(snapshot: ParentGestureSnapshot): void {
    if (!snapshot.held.left && !snapshot.held.right) {
      if (this.ringsDrawn) {
        this.leftRing.clear();
        this.rightRing.clear();
        this.ringsDrawn = false;
      }
      return;
    }

    drawProgressRing(this.leftRing, this.ringLeft.x, this.ringLeft.y, {
      radius: this.ringRadius,
      progress: snapshot.held.left ? snapshot.progress : 0
    });
    drawProgressRing(this.rightRing, this.ringRight.x, this.ringRight.y, {
      radius: this.ringRadius,
      progress: snapshot.held.right ? snapshot.progress : 0
    });
    this.ringsDrawn = true;
  }

  private handleShutdown(): void {
    this.input.off(Phaser.Input.Events.POINTER_DOWN, this.handlePointerDown, this);
    this.input.off(Phaser.Input.Events.POINTER_MOVE, this.handlePointerMove, this);
    this.input.off(Phaser.Input.Events.POINTER_UP, this.handlePointerUp, this);
    this.input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.handlePointerUp, this);
    this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.events.off(Phaser.Scenes.Events.RESUME, this.handleResume, this);
    window.removeEventListener('blur', this.handleBlur);

    this.tweens.killAll();
    this.interaction.clear();
    for (const animal of this.animals) {
      animal.destroy();
    }
    this.animals = [];
    this.player.destroy();
    this.hud.destroy();
    this.celebration.destroy();
    this.decor.destroy();
    this.leftRing.destroy();
    this.rightRing.destroy();
  }
}

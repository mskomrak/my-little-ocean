import Phaser from 'phaser';
import { TextureKeys } from '../art/keys';
import { Depth } from '../game/depth';
import { cornerZoneSize } from '../interaction/parentGesture';
import { IconButton } from './IconButton';
import { getSafeAreaInsets, type SafeAreaInsets } from './safeArea';

export interface HudLabels {
  collection: string;
  bubbles: string;
  find: string;
  colorMatch: string;
  counting: string;
  back: string;
  soundOn: string;
  soundOff: string;
}

export interface HudOptions {
  labels: HudLabels;
  onCollection?: () => void;
  onBubbles?: () => void;
  onFind?: () => void;
  onColorMatch?: () => void;
  onCounting?: () => void;
  onBack?: () => void;
  onToggleMute?: () => void;
  onPressFeedback?: () => void;
}

interface LabelledButton {
  button: IconButton;
  labelKey: keyof HudLabels;
}

/**
 * Shared on-screen controls.
 *
 * Buttons live in one container above the world. The scene asks `hitTest`
 * before reacting to a touch, so tapping a button never also moves the fish or
 * interacts with an animal underneath.
 */
export class Hud {
  private readonly container: Phaser.GameObjects.Container;

  private readonly unit: number;

  private readonly activityButtons: LabelledButton[] = [];

  private backButton?: IconButton;

  private muteButton?: IconButton;

  private muted = false;

  constructor(scene: Phaser.Scene, options: HudOptions) {
    const { width, height } = scene.scale;
    this.unit = Phaser.Math.Clamp(Math.min(width, height) * 0.115, 54, 92);
    this.container = scene.add.container(0, 0).setDepth(Depth.hud);

    const feedback = options.onPressFeedback;

    if (options.onBack) {
      this.backButton = new IconButton(scene, {
        size: this.unit,
        iconKey: TextureKeys.iconBack,
        label: options.labels.back,
        iconFill: 0xffffff,
        onPress: options.onBack,
        onPressFeedback: feedback
      });
      this.add(this.backButton);
    }

    if (options.onToggleMute) {
      this.muteButton = new IconButton(scene, {
        size: this.unit * 0.74,
        iconKey: TextureKeys.iconSoundOn,
        iconFill: 0xffffff,
        onPress: options.onToggleMute,
        onPressFeedback: feedback
      });
      this.add(this.muteButton);
    }

    const activities: Array<{
      iconKey: string;
      labelKey: keyof HudLabels;
      onPress?: () => void;
    }> = [
      { iconKey: TextureKeys.iconAnimals, labelKey: 'collection', onPress: options.onCollection },
      { iconKey: TextureKeys.iconBubbles, labelKey: 'bubbles', onPress: options.onBubbles },
      { iconKey: TextureKeys.iconFind, labelKey: 'find', onPress: options.onFind },
      { iconKey: TextureKeys.iconColor, labelKey: 'colorMatch', onPress: options.onColorMatch },
      { iconKey: TextureKeys.iconCount, labelKey: 'counting', onPress: options.onCounting }
    ];

    for (const activity of activities) {
      if (!activity.onPress) {
        continue;
      }
      const button = new IconButton(scene, {
        size: this.unit,
        iconKey: activity.iconKey,
        label: options.labels[activity.labelKey],
        iconFill: 0xffffff,
        onPress: activity.onPress,
        onPressFeedback: feedback
      });
      this.activityButtons.push({ button, labelKey: activity.labelKey });
      this.add(button);
    }
  }

  get mutedState(): boolean {
    return this.muted;
  }

  layout(width: number, height: number, insets: SafeAreaInsets = getSafeAreaInsets()): void {
    const unit = this.unit;
    const gap = unit * 0.28;
    const rowY = height - insets.bottom - unit * 0.62 - 14;

    const total =
      this.activityButtons.length * unit + Math.max(0, this.activityButtons.length - 1) * gap;
    let x = width / 2 - total / 2 + unit / 2;
    for (const { button } of this.activityButtons) {
      button.setPosition(x, rowY);
      x += unit + gap;
    }

    const cornerY = insets.top + unit * 0.62 + 10;
    this.backButton?.setPosition(insets.left + unit * 0.62 + 10, cornerY);

    // The parent gate holds both top corners, so the mute button is kept just
    // inside the gesture zone: a corner press can never also toggle sound.
    const clearance = cornerZoneSize(width, height);
    const muteRadius = this.muteButton?.radius ?? 0;
    this.muteButton?.setPosition(
      width - insets.right - clearance - muteRadius - 12,
      insets.top + unit * 0.46 + 12
    );
  }

  /** Re-applies localized labels, for example after a language change. */
  setLabels(labels: HudLabels): void {
    this.backButton?.setLabel(labels.back);
    for (const { button, labelKey } of this.activityButtons) {
      button.setLabel(labels[labelKey]);
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.muteButton?.setIcon(muted ? TextureKeys.iconSoundOff : TextureKeys.iconSoundOn);
  }

  hitTest(x: number, y: number): boolean {
    if (this.backButton?.hitTest(x, y) || this.muteButton?.hitTest(x, y)) {
      return true;
    }
    return this.activityButtons.some(({ button }) => button.hitTest(x, y));
  }

  destroy(): void {
    for (const { button } of this.activityButtons) {
      button.destroy();
    }
    this.backButton?.destroy();
    this.muteButton?.destroy();
    this.container.destroy(true);
  }

  private add(button: IconButton): void {
    this.container.add(button.container);
  }
}

import Phaser from 'phaser';
import { audio, currentLanguage, progressStore, syncAudioSettings } from '../game/context';
import { LANGUAGES, LANGUAGE_NAMES, t, type LanguageCode } from '../localization';
import { drawOceanBackground } from '../reef/background';
import { HoldButton } from '../ui/HoldButton';
import { getSafeAreaInsets, safeBounds } from '../ui/safeArea';
import { Slider } from '../ui/Slider';
import { TextButton } from '../ui/TextButton';
import { labelStyle } from '../ui/textStyle';
import { toggleMute } from './hudHelpers';
import { SceneKeys } from './keys';

/** How much a slider must move before it replays its own sample feedback. */
const EFFECTS_SAMPLE_STEP = 0.1;
const VOICE_SAMPLE_STEP = 0.25;
const RESET_CONFIRMATION_MS = 2500;

/**
 * Parent settings.
 *
 * Adult-only: reached by holding both top corners on the reef. The scene is
 * launched while the reef is paused, so the world underneath is not running.
 * Every change is written through the shared progress store immediately.
 */
export class SettingsScene extends Phaser.Scene {
  private background!: Phaser.GameObjects.Graphics;

  private title!: Phaser.GameObjects.Text;

  private effectsSlider!: Slider;

  private voiceSlider!: Slider;

  private musicSlider!: Slider;

  private muteButton!: TextButton;

  private languageButtons: Array<{ code: LanguageCode; button: TextButton }> = [];

  private resetHint!: Phaser.GameObjects.Text;

  private resetButton!: HoldButton;

  private doneButton!: TextButton;

  private lastEffectsSample = -1;

  private lastVoiceSample = -1;

  private resetConfirmed = false;

  constructor() {
    super(SceneKeys.settings);
  }

  create(): void {
    this.background = this.add.graphics();
    this.title = this.add.text(0, 0, '', labelStyle({ size: 36 })).setOrigin(0.5);

    const settings = progressStore.settings;

    this.effectsSlider = new Slider(this, {
      label: '',
      value: settings.effectsVolume,
      onChange: (value) => this.handleEffectsChange(value),
      onPress: () => this.playEffectsSample(),
      onRelease: () => this.playEffectsSample()
    });
    this.voiceSlider = new Slider(this, {
      label: '',
      value: settings.voiceVolume,
      onChange: (value) => this.handleVoiceChange(value),
      onPress: () => this.playVoiceSample(),
      onRelease: () => this.playVoiceSample()
    });
    this.musicSlider = new Slider(this, {
      label: '',
      value: settings.musicVolume,
      onChange: (value) => this.handleMusicChange(value)
    });

    this.muteButton = new TextButton(this, {
      label: '',
      onPress: () => this.handleMuteToggle(),
      onPressFeedback: () => audio.play('button')
    });
    this.muteButton.setSelected(settings.muted);

    this.languageButtons = LANGUAGES.map((code) => ({
      code,
      button: new TextButton(this, {
        label: LANGUAGE_NAMES[code],
        onPress: () => this.handleLanguageChange(code),
        onPressFeedback: () => audio.play('button')
      })
    }));

    this.resetHint = this.add
      .text(0, 0, '', labelStyle({ size: 16, color: '#ffd9cf' }))
      .setOrigin(0.5);
    this.resetButton = new HoldButton(this, {
      label: '',
      onConfirm: () => this.handleReset(),
      onPressFeedback: () => audio.play('soft')
    });
    this.doneButton = new TextButton(this, {
      label: '',
      onPress: () => this.close(),
      onPressFeedback: () => audio.play('button')
    });

    this.refreshTexts();

    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);

    this.layout(this.scale.width, this.scale.height);
  }

  private handleEffectsChange(value: number): void {
    progressStore.updateSettings({ effectsVolume: value });
    syncAudioSettings();
    if (Math.abs(value - this.lastEffectsSample) >= EFFECTS_SAMPLE_STEP) {
      this.playEffectsSample();
    }
  }

  private playEffectsSample(): void {
    this.lastEffectsSample = this.effectsSlider.currentValue;
    audio.unlock();
    audio.play('button');
  }

  private handleVoiceChange(value: number): void {
    progressStore.updateSettings({ voiceVolume: value });
    syncAudioSettings();
    // Speaking on every drag frame would chop the sample; a coarse step keeps it
    // live without turning into stutter.
    if (Math.abs(value - this.lastVoiceSample) >= VOICE_SAMPLE_STEP) {
      this.playVoiceSample();
    }
  }

  private playVoiceSample(): void {
    this.lastVoiceSample = this.voiceSlider.currentValue;
    audio.unlock();
    audio.speak(t('voiceSample', currentLanguage()), currentLanguage());
  }

  private handleMusicChange(value: number): void {
    progressStore.updateSettings({ musicVolume: value });
    syncAudioSettings();
  }

  private handleMuteToggle(): void {
    toggleMute({
      setMuted: (muted) => this.muteButton.setSelected(muted)
    });
    this.refreshTexts();
  }

  private handleLanguageChange(language: LanguageCode): void {
    progressStore.updateSettings({ language });
    syncAudioSettings();
    this.refreshTexts();
    audio.unlock();
    audio.speak(t('voiceSample', language), language);
  }

  private handleReset(): void {
    progressStore.reset();
    audio.play('success');

    this.resetConfirmed = true;
    this.resetButton.setLabel(t('resetDone', currentLanguage()));
    this.resetHint.setText('');

    this.time.delayedCall(RESET_CONFIRMATION_MS, () => {
      this.resetConfirmed = false;
      this.refreshTexts();
      // Re-arm so a parent can reset again if they want to.
      this.resetButton.reset();
    });
  }

  private refreshTexts(): void {
    const language = currentLanguage();
    const muted = progressStore.settings.muted;

    this.title.setText(t('settings', language));
    this.effectsSlider.setLabel(t('effects', language));
    this.voiceSlider.setLabel(t('voice', language));
    this.musicSlider.setLabel(t('music', language));
    this.muteButton.setLabel(t(muted ? 'soundOff' : 'soundOn', language));
    this.doneButton.setLabel(t('done', language));
    if (!this.resetConfirmed) {
      this.resetHint.setText(t('resetHint', language));
      this.resetButton.setLabel(t('resetProgress', language));
    }
    for (const { code, button } of this.languageButtons) {
      button.setSelected(code === language);
    }

    // Mute overrides all three sliders, so show that the levels are inactive.
    const sliderAlpha = muted ? 0.55 : 1;
    this.effectsSlider.container.setAlpha(sliderAlpha);
    this.voiceSlider.container.setAlpha(sliderAlpha);
    this.musicSlider.container.setAlpha(sliderAlpha);
  }

  private close(): void {
    audio.play('button');
    this.scene.resume(SceneKeys.reef);
    this.scene.stop();
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(width: number, height: number): void {
    const insets = getSafeAreaInsets();
    const bounds = safeBounds(width, height, insets);
    const min = Math.min(width, height);

    drawOceanBackground(this.background, width, height, { sand: false });

    const headerHeight = Phaser.Math.Clamp(min * 0.13, 46, 84);
    const footerHeight = Phaser.Math.Clamp(min * 0.26, 96, 150);
    const contentTop = bounds.y + headerHeight;
    const footerTop = bounds.y + bounds.height - footerHeight;
    const contentHeight = Math.max(120, footerTop - 12 - contentTop);
    // Cap the row height so controls stay visually grouped on a large screen
    // instead of drifting apart, then centre the four rows in the free space.
    const rowHeight = Math.min(contentHeight / 4, 120);
    const rowsTop = contentTop + (contentHeight - rowHeight * 4) / 2;
    const labelSize = Math.round(Phaser.Math.Clamp(min * 0.032, 15, 22));

    this.title.setPosition(width / 2, insets.top + headerHeight / 2);
    this.title.setFontSize(Math.round(Phaser.Math.Clamp(min * 0.058, 22, 40)));

    const sliderWidth = Phaser.Math.Clamp(bounds.width * 0.52, 200, 560);
    const sliderX = width / 2;
    this.effectsSlider.setLayout(
      sliderX,
      rowsTop + rowHeight * 0.5,
      sliderWidth,
      rowHeight,
      labelSize
    );
    this.voiceSlider.setLayout(
      sliderX,
      rowsTop + rowHeight * 1.5,
      sliderWidth,
      rowHeight,
      labelSize
    );
    this.musicSlider.setLayout(
      sliderX,
      rowsTop + rowHeight * 2.5,
      sliderWidth,
      rowHeight,
      labelSize
    );

    const controlY = rowsTop + rowHeight * 3.5;
    const gap = Phaser.Math.Clamp(min * 0.02, 8, 16);
    const buttonWidth = Phaser.Math.Clamp(
      (Math.min(bounds.width - 48, 620) - gap * 2) / 3,
      84,
      180
    );
    const buttonHeight = Phaser.Math.Clamp(rowHeight * 0.52, 38, 62);
    const groupWidth = buttonWidth * 3 + gap * 2;
    let x = sliderX - groupWidth / 2;

    this.muteButton.setLayout(x + buttonWidth / 2, controlY, buttonWidth, buttonHeight);
    x += buttonWidth + gap;
    for (const { button } of this.languageButtons) {
      button.setLayout(x + buttonWidth / 2, controlY, buttonWidth, buttonHeight);
      x += buttonWidth + gap;
    }

    const hintSize = Math.round(Phaser.Math.Clamp(min * 0.026, 12, 18));
    const footerButtonHeight = Phaser.Math.Clamp(footerHeight * 0.5, 44, 72);
    const resetWidth = Phaser.Math.Clamp(bounds.width * 0.34, 170, 360);
    const doneWidth = Phaser.Math.Clamp(bounds.width * 0.2, 110, 220);
    const resetX = bounds.x + 20 + resetWidth / 2;
    const doneX = bounds.x + bounds.width - 20 - doneWidth / 2;
    const buttonY = footerTop + footerHeight * 0.62;

    this.resetHint.setPosition(resetX, buttonY - footerButtonHeight / 2 - hintSize * 0.9);
    this.resetHint.setFontSize(hintSize);
    this.resetButton.setLayout(resetX, buttonY, resetWidth, footerButtonHeight);
    this.doneButton.setLayout(doneX, buttonY, doneWidth, footerButtonHeight);
  }

  private handleShutdown(): void {
    this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.tweens.killAll();
    this.effectsSlider.destroy();
    this.voiceSlider.destroy();
    this.musicSlider.destroy();
    this.muteButton.destroy();
    for (const { button } of this.languageButtons) {
      button.destroy();
    }
    this.languageButtons = [];
    this.resetButton.destroy();
    this.resetHint.destroy();
    this.doneButton.destroy();

    // Safety net: never leave the reef paused if this scene ends some other way.
    if (this.scene.isPaused(SceneKeys.reef)) {
      this.scene.resume(SceneKeys.reef);
    }
  }
}

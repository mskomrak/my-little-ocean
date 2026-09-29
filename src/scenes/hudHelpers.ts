import { audio, progressStore, syncAudioSettings } from '../game/context';
import { t, type LanguageCode } from '../localization';
import type { HudLabels } from '../ui/Hud';

/** Anything that shows the current mute state (the HUD, the settings toggle). */
export interface MuteIndicator {
  setMuted(muted: boolean): void;
}

/** Localized HUD labels, shared by every scene. */
export function hudLabels(language: LanguageCode): HudLabels {
  return {
    collection: t('animals', language),
    bubbles: t('bubbles', language),
    find: t('find', language),
    colorMatch: t('colorMatch', language),
    counting: t('counting', language),
    back: t('back', language),
    soundOn: t('soundOn', language),
    soundOff: t('soundOff', language)
  };
}

/** Mute is persisted and takes effect immediately in every scene. */
export function toggleMute(indicator: MuteIndicator): void {
  const nextMuted = !progressStore.settings.muted;
  progressStore.setMuted(nextMuted);
  syncAudioSettings();
  indicator.setMuted(nextMuted);

  if (nextMuted) {
    audio.stopSpeech();
  } else {
    audio.unlock();
    audio.play('button');
  }
}

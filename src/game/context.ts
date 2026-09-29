import { AudioService } from '../audio/AudioService';
import type { LanguageCode } from '../localization';
import { createBrowserStorage, ProgressStore } from '../progress/ProgressStore';

/**
 * Shared services.
 *
 * A single progress store and audio service are used by every scene so
 * discovery state, settings and audio unlocking stay consistent.
 */
export const progressStore = new ProgressStore({ storage: createBrowserStorage() });

export const audio = new AudioService();

audio.applySettings(progressStore.settings);

export function currentLanguage(): LanguageCode {
  return progressStore.settings.language;
}

/** Re-read persisted settings into the audio service. */
export function syncAudioSettings(): void {
  audio.applySettings(progressStore.settings);
}

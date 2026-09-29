import { DEFAULT_LANGUAGE, resolveLanguage, type LanguageCode } from '../localization';

export const SAVE_VERSION = 1;
export const SAVE_KEY = 'my-little-ocean/save';

export interface SaveSettings {
  musicVolume: number;
  effectsVolume: number;
  voiceVolume: number;
  language: LanguageCode;
  muted: boolean;
}

export interface SaveGame {
  version: number;
  discoveredAnimals: string[];
  settings: SaveSettings;
}

export function createDefaultSave(): SaveGame {
  return {
    version: SAVE_VERSION,
    discoveredAnimals: [],
    settings: {
      musicVolume: 0.5,
      effectsVolume: 0.8,
      voiceVolume: 0.9,
      language: DEFAULT_LANGUAGE,
      muted: false
    }
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function clampUnit(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(Math.max(value, 0), 1);
}

function normalizeDiscovered(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const seen = new Set<string>();
  for (const entry of value) {
    if (typeof entry !== 'string') {
      continue;
    }
    const id = entry.trim();
    if (id.length > 0) {
      seen.add(id);
    }
  }
  return [...seen];
}

function normalizeSettings(value: unknown): SaveSettings {
  const defaults = createDefaultSave().settings;
  if (!isRecord(value)) {
    return defaults;
  }

  return {
    musicVolume: clampUnit(value.musicVolume, defaults.musicVolume),
    effectsVolume: clampUnit(value.effectsVolume, defaults.effectsVolume),
    voiceVolume: clampUnit(value.voiceVolume, defaults.voiceVolume),
    language: resolveLanguage(value.language),
    muted: value.muted === true
  };
}

/**
 * Parse persisted progress.
 *
 * Anything unexpected is replaced by a safe default instead of throwing, so a
 * malformed or partially-written save can never stop the game from starting.
 * Fields that are still understandable are kept, which makes version bumps
 * non-destructive while still allowing explicit migrations later.
 */
export function parseSave(raw: string | null | undefined): SaveGame {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return createDefaultSave();
  }

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return createDefaultSave();
  }

  if (!isRecord(data)) {
    return createDefaultSave();
  }

  // The persisted `version` is not branched on yet: known fields are salvaged
  // and unknown ones ignored, which keeps old or partial saves usable. Explicit
  // migrations can be added here when a schema change requires them.
  return {
    version: SAVE_VERSION,
    discoveredAnimals: normalizeDiscovered(data.discoveredAnimals),
    settings: normalizeSettings(data.settings)
  };
}

export function serializeSave(save: SaveGame): string {
  const normalized: SaveGame = {
    version: SAVE_VERSION,
    discoveredAnimals: normalizeDiscovered(save.discoveredAnimals),
    settings: normalizeSettings(save.settings)
  };
  return JSON.stringify(normalized);
}

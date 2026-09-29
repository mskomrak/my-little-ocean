import { isAnimalId } from '../animals/registry';
import { parseSave, SAVE_KEY, serializeSave, type SaveGame, type SaveSettings } from './saveGame';

/** Only the part of the Web Storage API this game needs. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface ProgressStoreOptions {
  storage: StorageLike;
  key?: string;
}

/** Storage that never throws, used as a fallback when `localStorage` is blocked. */
export function createMemoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    }
  };
}

/**
 * Wraps `localStorage` and degrades to in-memory storage when it is unavailable
 * (private browsing, storage disabled, quota exceeded). Progress then lasts for
 * the session instead of breaking the game.
 */
export function createBrowserStorage(): StorageLike {
  try {
    if (typeof localStorage === 'undefined') {
      return createMemoryStorage();
    }
    const probeKey = `${SAVE_KEY}/probe`;
    localStorage.setItem(probeKey, '1');
    localStorage.removeItem(probeKey);
    return {
      getItem: (key) => localStorage.getItem(key),
      setItem: (key, value) => localStorage.setItem(key, value),
      removeItem: (key) => localStorage.removeItem(key)
    };
  } catch {
    return createMemoryStorage();
  }
}

/**
 * Shared, versioned progress state. Writes happen immediately after a change so
 * a discovery survives reload, tab suspension or an app being backgrounded.
 */
export class ProgressStore {
  private state: SaveGame;

  private readonly storage: StorageLike;

  private readonly key: string;

  constructor({ storage, key = SAVE_KEY }: ProgressStoreOptions) {
    this.storage = storage;
    this.key = key;
    this.state = this.read();
  }

  get settings(): SaveSettings {
    return { ...this.state.settings };
  }

  get discoveredAnimals(): readonly string[] {
    return this.state.discoveredAnimals;
  }

  isDiscovered(animalId: string): boolean {
    return this.state.discoveredAnimals.includes(animalId);
  }

  /** Marks an animal discovered. Returns `true` only for the first time. */
  discover(animalId: string): boolean {
    if (!isAnimalId(animalId) || this.isDiscovered(animalId)) {
      return false;
    }
    this.state.discoveredAnimals = [...this.state.discoveredAnimals, animalId];
    this.persist();
    return true;
  }

  updateSettings(patch: Partial<SaveSettings>): void {
    this.state.settings = { ...this.state.settings, ...patch };
    this.persist();
  }

  setMuted(muted: boolean): void {
    this.updateSettings({ muted });
  }

  /**
   * Clears discovered animals only. A parent's volume, language and mute
   * choices are not progress, so a reset never silently discards them.
   */
  reset(): void {
    this.state.discoveredAnimals = [];
    this.persist();
  }

  private read(): SaveGame {
    let raw: string | null;
    try {
      raw = this.storage.getItem(this.key);
    } catch {
      raw = null;
    }

    const parsed = parseSave(raw);
    // Ignore ids that no longer exist in the registry so stale or hand-edited
    // data can never break the collection screen.
    parsed.discoveredAnimals = parsed.discoveredAnimals.filter((id) => isAnimalId(id));
    return parsed;
  }

  private persist(): void {
    try {
      this.storage.setItem(this.key, serializeSave(this.state));
    } catch {
      // Losing persistence must never interrupt play.
    }
  }
}

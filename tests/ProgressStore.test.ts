import { describe, expect, it } from 'vitest';
import { ProgressStore, type StorageLike } from '../src/progress/ProgressStore';
import { SAVE_KEY } from '../src/progress/saveGame';

function createFakeStorage(initial: Record<string, string> = {}): StorageLike & {
  readonly data: Map<string, string>;
} {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    }
  };
}

describe('ProgressStore', () => {
  it('discovers an animal only once', () => {
    const store = new ProgressStore({ storage: createFakeStorage() });

    expect(store.isDiscovered('octopus')).toBe(false);
    expect(store.discover('octopus')).toBe(true);
    expect(store.discover('octopus')).toBe(false);
    expect(store.isDiscovered('octopus')).toBe(true);
    expect(store.discoveredAnimals).toEqual(['octopus']);
  });

  it('persists discovery immediately', () => {
    const storage = createFakeStorage();
    const store = new ProgressStore({ storage });
    store.discover('turtle');

    expect(storage.data.has(SAVE_KEY)).toBe(true);

    const reloaded = new ProgressStore({ storage });
    expect(reloaded.isDiscovered('turtle')).toBe(true);
  });

  it('ignores unknown animal ids', () => {
    const store = new ProgressStore({ storage: createFakeStorage() });
    expect(store.discover('unicorn')).toBe(false);
    expect(store.discoveredAnimals).toEqual([]);
  });

  it('drops unknown ids from persisted data', () => {
    const storage = createFakeStorage({
      [SAVE_KEY]: JSON.stringify({ discoveredAnimals: ['octopus', 'unicorn'] })
    });
    const store = new ProgressStore({ storage });

    expect(store.isDiscovered('octopus')).toBe(true);
    expect(store.isDiscovered('unicorn')).toBe(false);
    expect(store.discoveredAnimals).toEqual(['octopus']);
  });

  it('starts safely when stored data is corrupted', () => {
    const storage = createFakeStorage({ [SAVE_KEY]: '<<<not json>>>' });
    const store = new ProgressStore({ storage });

    expect(store.discoveredAnimals).toEqual([]);
    expect(store.discover('crab')).toBe(true);
  });

  it('survives storage that throws', () => {
    const throwingStorage: StorageLike = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('quota');
      },
      removeItem: () => {
        throw new Error('blocked');
      }
    };

    const store = new ProgressStore({ storage: throwingStorage });
    expect(store.discoveredAnimals).toEqual([]);
    expect(() => store.discover('crab')).not.toThrow();
    expect(store.isDiscovered('crab')).toBe(true);
  });

  it('persists settings and reset clears progress without touching settings', () => {
    const storage = createFakeStorage();
    const store = new ProgressStore({ storage });

    store.updateSettings({ muted: true, language: 'hr' });
    expect(store.settings.muted).toBe(true);
    expect(store.settings.language).toBe('hr');

    store.discover('crab');
    store.reset();

    expect(store.discoveredAnimals).toEqual([]);
    // A parent's volume/language choices are not progress.
    expect(store.settings.muted).toBe(true);
    expect(store.settings.language).toBe('hr');

    const reloaded = new ProgressStore({ storage });
    expect(reloaded.discoveredAnimals).toEqual([]);
    expect(reloaded.settings.muted).toBe(true);
    expect(reloaded.settings.language).toBe('hr');
  });

  it('patches only the settings it is given', () => {
    const store = new ProgressStore({ storage: createFakeStorage() });
    const defaults = store.settings;

    store.updateSettings({ musicVolume: 0.2 });

    expect(store.settings.musicVolume).toBe(0.2);
    expect(store.settings.effectsVolume).toBe(defaults.effectsVolume);
    expect(store.settings.voiceVolume).toBe(defaults.voiceVolume);
    expect(store.settings.language).toBe(defaults.language);
    expect(store.settings.muted).toBe(defaults.muted);
  });
});

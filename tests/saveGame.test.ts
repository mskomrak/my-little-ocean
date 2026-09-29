import { describe, expect, it } from 'vitest';
import {
  createDefaultSave,
  parseSave,
  SAVE_VERSION,
  serializeSave
} from '../src/progress/saveGame';

describe('saveGame', () => {
  it('creates a valid default save', () => {
    const save = createDefaultSave();
    expect(save.version).toBe(SAVE_VERSION);
    expect(save.discoveredAnimals).toEqual([]);
    expect(save.settings.language).toBe('en');
    expect(save.settings.muted).toBe(false);
  });

  it('treats missing data as a valid empty save', () => {
    expect(parseSave(null)).toEqual(createDefaultSave());
    expect(parseSave(undefined)).toEqual(createDefaultSave());
    expect(parseSave('')).toEqual(createDefaultSave());
    expect(parseSave('   ')).toEqual(createDefaultSave());
  });

  it('falls back safely for malformed data', () => {
    expect(parseSave('{ not json')).toEqual(createDefaultSave());
    expect(parseSave('"a string"')).toEqual(createDefaultSave());
    expect(parseSave('42')).toEqual(createDefaultSave());
    expect(parseSave('[1,2,3]')).toEqual(createDefaultSave());
  });

  it('sanitizes understandable but invalid fields', () => {
    const save = parseSave(
      JSON.stringify({
        version: 0,
        discoveredAnimals: ['octopus', 'octopus', 5, '', '  turtle ', null],
        settings: {
          musicVolume: 5,
          effectsVolume: -3,
          voiceVolume: 'loud',
          language: 'de',
          muted: 'yes'
        }
      })
    );

    expect(save.version).toBe(SAVE_VERSION);
    expect(save.discoveredAnimals).toEqual(['octopus', 'turtle']);
    expect(save.settings.musicVolume).toBe(1);
    expect(save.settings.effectsVolume).toBe(0);
    expect(save.settings.voiceVolume).toBe(createDefaultSave().settings.voiceVolume);
    expect(save.settings.language).toBe('en');
    expect(save.settings.muted).toBe(false);
  });

  it('keeps known fields from a partial save', () => {
    const save = parseSave(JSON.stringify({ discoveredAnimals: ['crab'] }));
    expect(save.discoveredAnimals).toEqual(['crab']);
    expect(save.settings).toEqual(createDefaultSave().settings);
  });

  it('round-trips through serialize/parse', () => {
    const save = createDefaultSave();
    save.discoveredAnimals = ['octopus', 'turtle'];
    save.settings.language = 'hr';
    save.settings.muted = true;

    expect(parseSave(serializeSave(save))).toEqual(save);
  });
});

import { describe, expect, it } from 'vitest';
import {
  formatTemplate,
  isLanguageCode,
  LANGUAGE_NAMES,
  localizedString,
  resolveLanguage,
  t
} from '../src/localization';

describe('localization', () => {
  it('resolves supported languages and falls back to English', () => {
    expect(isLanguageCode('en')).toBe(true);
    expect(isLanguageCode('hr')).toBe(true);
    expect(isLanguageCode('de')).toBe(false);
    expect(resolveLanguage('hr')).toBe('hr');
    expect(resolveLanguage('de')).toBe('en');
    expect(resolveLanguage(undefined)).toBe('en');
    expect(resolveLanguage(7)).toBe('en');
  });

  it('falls back to English when a translation is missing', () => {
    expect(localizedString({ en: 'Octopus', hr: 'Hobotnica' }, 'hr')).toBe('Hobotnica');
    expect(localizedString({ en: 'Octopus' }, 'hr')).toBe('Octopus');
  });

  it('looks up UI strings by key', () => {
    expect(t('newFriend', 'en')).toBe('New friend!');
    expect(t('newFriend', 'hr')).toBe('Novi prijatelj!');
  });

  it('fills template placeholders', () => {
    expect(formatTemplate(t('findPrompt', 'en'), { animal: 'Turtle' })).toBe('Find the Turtle!');
    expect(formatTemplate('{a} and {b}', { a: '1', b: '2' })).toBe('1 and 2');
    expect(formatTemplate('{missing}', {})).toBe('{missing}');
  });

  it('has parent settings strings in both languages', () => {
    const keys = [
      'settings',
      'done',
      'effects',
      'voice',
      'music',
      'language',
      'resetProgress',
      'resetHint',
      'resetDone',
      'voiceSample'
    ] as const;

    for (const key of keys) {
      expect(t(key, 'en').length).toBeGreaterThan(0);
      expect(t(key, 'hr').length).toBeGreaterThan(0);
      expect(t(key, 'hr')).not.toBe(t(key, 'en'));
    }
  });

  it('names each language in its own language', () => {
    expect(LANGUAGE_NAMES.en).toBe('English');
    expect(LANGUAGE_NAMES.hr).toBe('Hrvatski');
  });
});

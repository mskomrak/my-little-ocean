/**
 * Minimal localization layer.
 *
 * Gameplay logic never hard-codes a display string; content definitions expose
 * localized values and UI text is looked up by key. Voice assets are optional,
 * so text is used as the spoken name fallback.
 */
export type LanguageCode = 'en' | 'hr';

export interface LocalizedString {
  en: string;
  hr?: string;
}

export const LANGUAGES: readonly LanguageCode[] = ['en', 'hr'];

/** Language names are always shown in their own language. */
export const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  en: 'English',
  hr: 'Hrvatski'
};

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

export function isLanguageCode(value: unknown): value is LanguageCode {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value);
}

/** Coerce arbitrary (possibly persisted) input to a supported language. */
export function resolveLanguage(value: unknown): LanguageCode {
  return isLanguageCode(value) ? value : DEFAULT_LANGUAGE;
}

export function localizedString(value: LocalizedString, language: LanguageCode): string {
  if (language === 'hr') {
    return value.hr ?? value.en;
  }
  return value.en;
}

export type UiStringKey =
  | 'gameTitle'
  | 'newFriend'
  | 'animals'
  | 'bubbles'
  | 'find'
  | 'colorMatch'
  | 'back'
  | 'soundOn'
  | 'soundOff'
  | 'findPrompt'
  | 'colorPrompt'
  | 'colorRed'
  | 'colorBlue'
  | 'colorYellow'
  | 'colorGreen'
  | 'counting'
  | 'countPrompt'
  | 'number1'
  | 'number2'
  | 'number3'
  | 'number4'
  | 'number5'
  | 'tryAnotherOne'
  | 'wellDone'
  | 'settings'
  | 'done'
  | 'effects'
  | 'voice'
  | 'music'
  | 'language'
  | 'resetProgress'
  | 'resetHint'
  | 'resetDone'
  | 'voiceSample';

const UI_STRINGS: Record<UiStringKey, LocalizedString> = {
  gameTitle: { en: 'My Little Ocean', hr: 'Moj Mali Ocean' },
  newFriend: { en: 'New friend!', hr: 'Novi prijatelj!' },
  animals: { en: 'Animals', hr: 'Životinje' },
  bubbles: { en: 'Bubbles', hr: 'Mjehurići' },
  find: { en: 'Find', hr: 'Pronađi' },
  colorMatch: { en: 'Colors', hr: 'Boje' },
  back: { en: 'Back', hr: 'Natrag' },
  soundOn: { en: 'Sound on', hr: 'Zvuk uključen' },
  soundOff: { en: 'Sound off', hr: 'Zvuk isključen' },
  findPrompt: { en: 'Find the {animal}!', hr: 'Pronađi {animal}!' },
  colorPrompt: { en: 'Find the {color} fish!', hr: 'Pronađi {color} ribu!' },
  // Accusative feminine, so "Pronađi crvenu ribu!" reads correctly.
  colorRed: { en: 'red', hr: 'crvenu' },
  colorBlue: { en: 'blue', hr: 'plavu' },
  colorYellow: { en: 'yellow', hr: 'žutu' },
  colorGreen: { en: 'green', hr: 'zelenu' },
  // The counting prompt never names the counted noun: Croatian numeral+noun
  // agreement differs across 1 / 2-4 / 5+, so the number travels as a spoken
  // word and a row of slots instead of as a numeral in a sentence.
  counting: { en: 'Counting', hr: 'Brojanje' },
  countPrompt: { en: 'Count for the octopus!', hr: 'Broji za hobotnicu!' },
  // Feminine forms, because the things being counted are little fish.
  number1: { en: 'one', hr: 'jedna' },
  number2: { en: 'two', hr: 'dvije' },
  number3: { en: 'three', hr: 'tri' },
  number4: { en: 'four', hr: 'četiri' },
  number5: { en: 'five', hr: 'pet' },
  tryAnotherOne: { en: 'Try another one', hr: 'Probaj drugu' },
  wellDone: { en: 'Well done!', hr: 'Bravo!' },
  settings: { en: 'Settings', hr: 'Postavke' },
  done: { en: 'Done', hr: 'Gotovo' },
  effects: { en: 'Effects', hr: 'Zvukovi' },
  voice: { en: 'Voice', hr: 'Glas' },
  music: { en: 'Music', hr: 'Glazba' },
  language: { en: 'Language', hr: 'Jezik' },
  resetProgress: { en: 'Reset progress', hr: 'Obriši napredak' },
  resetHint: { en: 'Press and hold', hr: 'Pritisni i drži' },
  resetDone: { en: 'Progress cleared', hr: 'Napredak obrisan' },
  voiceSample: { en: 'Hello!', hr: 'Bok!' }
};

export function t(key: UiStringKey, language: LanguageCode): string {
  return localizedString(UI_STRINGS[key], language);
}

/** Fill `{placeholder}` tokens in a template. */
export function formatTemplate(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
}

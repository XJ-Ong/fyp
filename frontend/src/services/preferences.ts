import i18n from '../i18n/config';
import type { Language, LlmLanguagePreference, ThemePreference } from '../types';

const STORAGE_KEYS = {
  THEME: 'clearreview_theme',
  LLM_LANGUAGE: 'clearreview_llm_language',
} as const;

const LANGUAGES: Language[] = ['en', 'ms', 'zh', 'ta'];

export const normalizeLanguage = (value: string): Language => {
  const base = value.split('-')[0];
  return LANGUAGES.includes(base as Language) ? (base as Language) : 'en';
};

export const getTheme = (): ThemePreference => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.THEME);
    return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
  } catch {
    return 'system';
  }
};

export const setTheme = (value: ThemePreference): boolean => {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, value);
    return true;
  } catch {
    return false;
  }
};

export const getLlmLanguagePreference = (): LlmLanguagePreference => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.LLM_LANGUAGE);
    if (stored === 'auto') return 'auto';
    if (LANGUAGES.includes(stored as Language)) return stored as Language;
    return 'auto';
  } catch {
    return 'auto';
  }
};

export const setLlmLanguage = (value: LlmLanguagePreference): boolean => {
  try {
    localStorage.setItem(STORAGE_KEYS.LLM_LANGUAGE, value);
    return true;
  } catch {
    return false;
  }
};

export const getLlmLanguage = (): Language => {
  const preference = getLlmLanguagePreference();
  return preference === 'auto' ? normalizeLanguage(i18n.language) : preference;
};

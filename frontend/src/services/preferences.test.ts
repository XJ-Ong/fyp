import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../i18n/config', () => ({
  default: { language: 'zh-CN' },
}));

import {
  getLlmLanguage,
  getLlmLanguagePreference,
  getTheme,
  normalizeLanguage,
  setLlmLanguage,
  setTheme,
} from './preferences';

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

describe('getTheme', () => {
  it('defaults to system for missing or invalid stored values', () => {
    expect(getTheme()).toBe('system');
    localStorage.setItem('clearreview_theme', 'neon');
    expect(getTheme()).toBe('system');
  });

  it('round-trips a persisted theme', () => {
    expect(setTheme('dark')).toBe(true);
    expect(getTheme()).toBe('dark');
  });
});

describe('language normalization', () => {
  it('maps region codes and unknown values to supported base languages', () => {
    expect(normalizeLanguage('zh-CN')).toBe('zh');
    expect(normalizeLanguage('ta-IN')).toBe('ta');
    expect(normalizeLanguage('fr')).toBe('en');
  });

  it('uses the normalized UI language when LLM language is auto', () => {
    expect(getLlmLanguagePreference()).toBe('auto');
    expect(getLlmLanguage()).toBe('zh');
  });

  it('keeps an explicit LLM language independent of the UI language', () => {
    expect(setLlmLanguage('ms')).toBe(true);
    expect(getLlmLanguagePreference()).toBe('ms');
    expect(getLlmLanguage()).toBe('ms');
  });

  it('falls back to auto-follow for an invalid stored LLM language', () => {
    localStorage.setItem('clearreview_llm_language', 'fr');
    expect(getLlmLanguagePreference()).toBe('auto');
    expect(getLlmLanguage()).toBe('zh');
  });
});

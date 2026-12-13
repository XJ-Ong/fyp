import i18next, { type Resource } from 'i18next';
import { describe, expect, it } from 'vitest';
import en from './translations/en.json';
import ms from './translations/ms.json';
import zh from './translations/zh.json';
import ta from './translations/ta.json';

const flatten = (obj: Record<string, unknown>, prefix = ''): string[] =>
  Object.entries(obj).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null
      ? flatten(value as Record<string, unknown>, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );

const translations = { en, ms, zh, ta } as Record<string, Record<string, unknown>>;
const requiredKeys = [
  'results.fallbackNotice',
  'common.backendStatus',
  'common.status.ok',
  'common.status.degraded',
  'common.status.unavailable',
  'common.status.not_configured',
  'nav.analyze',
  'nav.history',
  'nav.settings',
  'settings.title',
  'settings.appearance',
  'settings.themeLight',
  'settings.themeDark',
  'settings.themeSystem',
  'settings.uiLanguage',
  'settings.uiLanguageHelp',
  'settings.llmLanguage',
  'settings.llmLanguageHelp',
  'settings.llmLanguageAuto',
  'settings.savedAnalyses',
  'settings.clearHistory',
  'history.pageTitle',
  'history.pageDescription',
  'history.openResult',
  'result.title',
  'result.notFound',
  'result.backToHistory',
  'result.savedAt',
  'result.language',
  'common.themeToggle',
];

describe('translations', () => {
  it('has identical keys in all four languages', () => {
    const keys = flatten(en).sort();
    for (const [lang, dict] of Object.entries(translations)) {
      expect(flatten(dict).sort(), `${lang} keys`).toEqual(keys);
    }
  });

  it('contains fallback and backend-status strings in every language', () => {
    for (const [lang, dict] of Object.entries(translations)) {
      const keys = flatten(dict);
      for (const key of requiredKeys) {
        expect(keys, `${lang}.${key}`).toContain(key);
      }
    }
  });
});

describe('interpolation', () => {
  const createT = (lang: string) => {
    const instance = i18next.createInstance();
    instance.init({
      lng: lang,
      resources: { [lang]: { translation: translations[lang] } } as Resource,
      interpolation: { escapeValue: false },
    });
    return instance.t.bind(instance);
  };

  it('interpolates analysis time and model version in every language', () => {
    for (const lang of Object.keys(translations)) {
      const t = createT(lang);
      const text = t('common.analysisComplete', { time: 123, version: 'v1' });
      expect(text, lang).toContain('123');
      expect(text, lang).toContain('v1');
      expect(text, lang).not.toContain('{time}');
      expect(text, lang).not.toContain('{version}');
    }
  });

  it('interpolates history counts in every language', () => {
    for (const lang of Object.keys(translations)) {
      const t = createT(lang);
      const text = t('history.minutesAgo', { count: 5 });
      expect(text, lang).toContain('5');
      expect(text, lang).not.toContain('{count}');
    }
  });
});

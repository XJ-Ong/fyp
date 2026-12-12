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

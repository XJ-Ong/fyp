import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import en from './translations/en.json';
import ms from './translations/ms.json';
import zh from './translations/zh.json';
import ta from './translations/ta.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ms: { translation: ms },
      zh: { translation: zh },
      ta: { translation: ta },
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'ms', 'zh', 'ta'],
    load: 'languageOnly', // Strip region codes (en-US → en, zh-CN → zh)
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'clearreview_language',
    },
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;

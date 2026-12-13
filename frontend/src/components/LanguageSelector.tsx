import type { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';
import { setLanguage } from '../services/storage';
import type { Language } from '../types';

const LanguageSelector = () => {
  const { i18n, t } = useTranslation();

  const languages: { code: Language; name: string }[] = [
    { code: 'en', name: t('language.en') },
    { code: 'ms', name: t('language.ms') },
    { code: 'zh', name: t('language.zh') },
    { code: 'ta', name: t('language.ta') },
  ];

  const handleChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value as Language;
    void i18n.changeLanguage(newLang);
    setLanguage(newLang);
  };

  return (
    <div className="flex items-center gap-2">
      <Globe className="w-5 h-5 text-content-muted" />
      <select
        value={i18n.language}
        onChange={handleChange}
        aria-label={t('settings.uiLanguage')}
        className="px-3 py-2 border border-border rounded-lg bg-surface text-content focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default LanguageSelector;

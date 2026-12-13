import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import LanguageSelector from '../components/LanguageSelector';
import { useTheme } from '../components/useTheme';
import { getLlmLanguagePreference, setLlmLanguage } from '../services/preferences';
import { clearHistory, getHistory } from '../services/storage';
import type { LlmLanguagePreference, ThemePreference } from '../types';

const SettingsPage = () => {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const [llmLanguage, setLlmLanguageState] = useState<LlmLanguagePreference>(() =>
    getLlmLanguagePreference(),
  );
  const [historyCount, setHistoryCount] = useState(() => getHistory().length);

  const themeOptions: { value: ThemePreference; label: string }[] = [
    { value: 'light', label: t('settings.themeLight') },
    { value: 'dark', label: t('settings.themeDark') },
    { value: 'system', label: t('settings.themeSystem') },
  ];

  const llmOptions: { value: LlmLanguagePreference; label: string }[] = [
    { value: 'auto', label: t('settings.llmLanguageAuto') },
    { value: 'en', label: t('language.en') },
    { value: 'ms', label: t('language.ms') },
    { value: 'zh', label: t('language.zh') },
    { value: 'ta', label: t('language.ta') },
  ];

  const handleLlmChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value as LlmLanguagePreference;
    setLlmLanguage(value);
    setLlmLanguageState(value);
  };

  const handleClear = () => {
    if (window.confirm(t('history.confirmClear'))) {
      clearHistory();
      setHistoryCount(0);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-content">{t('settings.title')}</h2>

      <section className="bg-surface rounded-xl shadow-lg border border-border p-6 space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-content">{t('settings.appearance')}</h3>
          <p className="text-sm text-content-muted">{t('settings.themeToggle')}</p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('settings.appearance')}>
          {themeOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={theme === option.value}
              onClick={() => setTheme(option.value)}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                theme === option.value
                  ? 'bg-primary-500 text-white border-primary-500'
                  : 'bg-surface text-content border-border hover:bg-surface-muted'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className="bg-surface rounded-xl shadow-lg border border-border p-6 space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-content">{t('settings.uiLanguage')}</h3>
          <p className="text-sm text-content-muted">{t('settings.uiLanguageHelp')}</p>
        </div>
        <LanguageSelector />
      </section>

      <section className="bg-surface rounded-xl shadow-lg border border-border p-6 space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-content">{t('settings.llmLanguage')}</h3>
          <p className="text-sm text-content-muted">{t('settings.llmLanguageHelp')}</p>
        </div>
        <label className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-content">{t('settings.llmLanguage')}</span>
          <select
            aria-label={t('settings.llmLanguage')}
            value={llmLanguage}
            onChange={handleLlmChange}
            className="px-3 py-2 rounded-lg border border-border bg-surface text-content focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {llmOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="bg-surface rounded-xl shadow-lg border border-border p-6 space-y-4">
        <h3 className="text-lg font-semibold text-content">{t('settings.savedAnalyses')}</h3>
        <p className="text-sm text-content-muted">
          {t('settings.savedAnalyses')}: {historyCount}
        </p>
        <button
          type="button"
          onClick={handleClear}
          className="px-4 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors font-medium"
        >
          {t('settings.clearHistory')}
        </button>
      </section>
    </div>
  );
};

export default SettingsPage;

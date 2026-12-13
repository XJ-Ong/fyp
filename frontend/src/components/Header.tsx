import { useTranslation } from 'react-i18next';
import { Moon, Sun } from 'lucide-react';
import NavBar from './NavBar';
import { useTheme } from './useTheme';

const Header = () => {
  const { t } = useTranslation();
  const { resolvedTheme, setTheme } = useTheme();

  const toggleTheme = () => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');

  return (
    <header className="bg-surface border-b border-border shadow-sm">
      <div className="container mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="app-logo h-10 w-10 shrink-0 text-primary-500" aria-hidden="true" />
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-content">{t('app.title')}</h1>
            <p className="text-sm text-content-muted mt-1">{t('app.subtitle')}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <NavBar />
          <button
            type="button"
            onClick={toggleTheme}
            title={t('common.themeToggle')}
            aria-label={t('common.themeToggle')}
            className="p-2 rounded-lg border border-border text-content-muted hover:bg-surface-muted hover:text-content transition-colors"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;

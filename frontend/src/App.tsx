import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { useTranslation } from 'react-i18next';
import Header from './components/Header';
import { ThemeProvider } from './components/ThemeProvider';
import AnalyzePage from './pages/AnalyzePage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';
import ResultDetailPage from './pages/ResultDetailPage';
import { checkHealth } from './services/api';
import type { BackendStatus } from './types';

function App() {
  const { t } = useTranslation();
  const [backendStatus, setBackendStatus] = useState<BackendStatus>('not_configured');

  useEffect(() => {
    let active = true;

    checkHealth()
      .then((health) => {
        if (!active) return;
        const statusMap: Record<string, BackendStatus> = {
          healthy: 'ok',
          degraded: 'degraded',
        };
        setBackendStatus(statusMap[health?.status ?? ''] ?? 'unavailable');
      })
      .catch(() => {
        if (active) setBackendStatus('unavailable');
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-surface text-content">
        <Header />

        <main className="container mx-auto px-4 py-8 max-w-5xl">
          <Routes>
            <Route path="/" element={<AnalyzePage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/results/:id" element={<ResultDetailPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <footer className="mt-16 py-6 text-center text-sm text-content-muted border-t border-border">
          <p>{t('common.footer')}</p>
          <p className="mt-1">
            {t('common.backendStatus')}: <span>{t(`common.status.${backendStatus}`)}</span>
          </p>
        </footer>
      </div>
    </ThemeProvider>
  );
}

export default App;

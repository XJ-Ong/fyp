import { useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Clock, History as HistoryIcon, Trash2 } from 'lucide-react';
import { clearHistory, deleteHistoryItem, getHistory } from '../services/storage';
import type { HistoryItem } from '../types';
import { formatSavedAt } from '../utils/formatDate';

const HistoryPage = () => {
  const { t, i18n } = useTranslation();
  const [history, setHistory] = useState<HistoryItem[]>(() => getHistory());

  const handleClear = () => {
    if (window.confirm(t('history.confirmClear'))) {
      clearHistory();
      setHistory([]);
    }
  };

  const handleDelete = (id: string) => {
    deleteHistoryItem(id);
    setHistory(getHistory());
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-content">{t('history.pageTitle')}</h2>
          <p className="text-sm text-content-muted mt-1">{t('history.pageDescription')}</p>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="px-4 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors font-medium"
          >
            {t('history.clear')}
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="bg-surface rounded-xl shadow-lg border border-border p-12 text-center text-content-muted">
          <HistoryIcon className="h-16 w-16 mx-auto mb-4" />
          <p>{t('history.empty')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item) => (
            <div
              key={item.id}
              className="bg-surface rounded-xl shadow p-4 border border-border flex items-start justify-between gap-4"
            >
              <Link to={`/results/${encodeURIComponent(item.id)}`} className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span
                    className={`text-xs font-medium px-2 py-1 rounded ${
                      item.prediction === 'AI-generated'
                        ? 'bg-cg-light text-cg-dark'
                        : 'bg-or-light text-or-dark'
                    }`}
                  >
                    {item.prediction === 'AI-generated'
                      ? t('results.aiGenerated')
                      : t('results.humanWritten')}
                  </span>
                  <span className="text-xs text-content-muted">
                    {formatSavedAt(item.timestamp, t, i18n.language)}
                  </span>
                  <span className="text-xs font-medium text-content">
                    {item.result.confidence_percent}
                  </span>
                  <span className="text-xs text-primary-600">{t('history.openResult')}</span>
                </div>
                <p className="text-sm text-content line-clamp-2">{item.textPreview}</p>
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                aria-label={t('history.delete')}
                className="p-2 rounded-lg hover:bg-red-50 transition-colors"
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-1 text-xs text-content-muted">
        <Clock className="h-3 w-3" />
        {history.length} {t('settings.savedAnalyses')}
      </div>
    </div>
  );
};

export default HistoryPage;

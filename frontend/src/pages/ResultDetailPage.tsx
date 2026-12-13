import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import ResultsDisplay from '../components/ResultsDisplay';
import { getHistory } from '../services/storage';
import type { AnalyzedResult } from '../types';
import { formatSavedAt } from '../utils/formatDate';

const ResultDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const item = getHistory().find((entry) => entry.id === id);

  if (!item) {
    return (
      <div className="bg-surface rounded-xl shadow-lg border border-border p-12 text-center">
        <h2 className="text-xl font-semibold text-content mb-2">{t('result.notFound')}</h2>
        <Link
          to="/history"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('result.backToHistory')}
        </Link>
      </div>
    );
  }

  const result: AnalyzedResult = {
    ...item.result,
    text: item.text,
    language: item.language,
    prediction: item.prediction,
    confidence: item.confidence,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-content">{t('result.title')}</h2>
          <p className="text-sm text-content-muted mt-1">
            {t('result.savedAt')}: {formatSavedAt(item.timestamp, t, i18n.language)} •{' '}
            {t('result.language')}:{' '}
            {item.language}
          </p>
        </div>
        <Link
          to="/history"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-surface text-content hover:bg-surface-muted transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('result.backToHistory')}
        </Link>
      </div>

      <div className="bg-surface-muted rounded-xl border border-border p-4">
        <p className="text-sm text-content whitespace-pre-wrap">{item.text}</p>
      </div>

      <ResultsDisplay result={result} />
    </div>
  );
};

export default ResultDetailPage;

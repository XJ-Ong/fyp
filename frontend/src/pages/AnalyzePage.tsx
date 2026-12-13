import { useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { AlertCircle, History } from 'lucide-react';
import ReviewInput from '../components/ReviewInput';
import ResultsDisplay from '../components/ResultsDisplay';
import LoadingSpinner from '../components/LoadingSpinner';
import { analyzeReview } from '../services/api';
import { getLlmLanguage } from '../services/preferences';
import { addToHistory } from '../services/storage';
import type { AnalyzedResult } from '../types';

const AnalyzePage = () => {
  const { t } = useTranslation();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalyzedResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');

  const handleAnalyze = async (text: string) => {
    setIsAnalyzing(true);
    setError(null);
    setInputText(text);

    try {
      const language = getLlmLanguage();
      const response = await analyzeReview(text, language);
      const fullResult: AnalyzedResult = { ...response, text, language };
      setResult(fullResult);
      addToHistory(fullResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setResult(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Link
          to="/history"
          className="flex items-center gap-2 px-4 py-2 bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors shadow-sm text-content"
        >
          <History className="h-4 w-4" />
          <span className="text-sm font-medium">{t('nav.history')}</span>
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3 animate-fadeIn">
          <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-medium text-red-900">{t('common.error')}</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
        </div>
      )}

      <ReviewInput
        key={inputText}
        onAnalyze={handleAnalyze}
        isLoading={isAnalyzing}
        initialText={inputText}
      />

      {isAnalyzing && (
        <div className="bg-surface rounded-xl shadow-lg p-12 border border-border animate-fadeIn">
          <LoadingSpinner size="lg" text={t('common.analyzing')} />
        </div>
      )}

      {!isAnalyzing && result && <ResultsDisplay result={result} />}

      {!isAnalyzing && !result && !error && (
        <div className="bg-surface rounded-xl shadow-lg p-12 border border-border text-center">
          <div className="text-content-muted mb-4">
            <svg
              className="h-24 w-24 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-content mb-2">
            {t('common.readyToAnalyze')}
          </h3>
          <p className="text-content-muted">{t('common.readyToAnalyzeDesc')}</p>
        </div>
      )}
    </div>
  );
};

export default AnalyzePage;

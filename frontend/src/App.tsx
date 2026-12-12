import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { History, AlertCircle } from 'lucide-react';
import Header from './components/Header';
import ReviewInput from './components/ReviewInput';
import ResultsDisplay from './components/ResultsDisplay';
import HistoryDrawer from './components/HistoryDrawer';
import LoadingSpinner from './components/LoadingSpinner';
import { analyzeReview, checkHealth } from './services/api';
import { addToHistory } from './services/storage';
import type { AnalyzedResult, BackendStatus, HistoryItem } from './types';
import './i18n/config';
import './index.css';

function App() {
  const { i18n, t } = useTranslation();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalyzedResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyKey, setHistoryKey] = useState(0);
  const [inputText, setInputText] = useState('');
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

  const handleAnalyze = async (text: string) => {
    setIsAnalyzing(true);
    setError(null);
    setInputText(text);

    try {
      const response = await analyzeReview(text, i18n.language as AnalyzedResult['language']);
      const fullResult: AnalyzedResult = {
        ...response,
        text,
        language: i18n.language as AnalyzedResult['language'],
      };
      setResult(fullResult);
      addToHistory(fullResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setResult(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectHistoryItem = (item: HistoryItem) => {
    setInputText(item.text);
    setResult({
      ...item.result,
      text: item.text,
      language: item.language,
      prediction: item.prediction,
      confidence: item.confidence,
    });
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        {/* History Button */}
        <div className="flex justify-end mb-4">
          <button
            onClick={() => {
              setHistoryKey((key) => key + 1);
              setIsHistoryOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
          >
            <History className="w-4 h-4" />
            <span className="text-sm font-medium">{t('history.title')}</span>
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3 animate-fadeIn">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-red-900">{t('common.error')}</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Input Section */}
        <div className="mb-8">
          <ReviewInput
            key={inputText}
            onAnalyze={handleAnalyze}
            isLoading={isAnalyzing}
            initialText={inputText}
          />
        </div>

        {/* Loading State */}
        {isAnalyzing && (
          <div className="bg-white rounded-xl shadow-lg p-12 border border-gray-200 animate-fadeIn">
            <LoadingSpinner size="lg" text={t('common.analyzing')} />
          </div>
        )}

        {/* Results Display */}
        {!isAnalyzing && result && <ResultsDisplay result={result} />}

        {/* Empty State */}
        {!isAnalyzing && !result && !error && (
          <div className="bg-white rounded-xl shadow-lg p-12 border border-gray-200 text-center">
            <div className="text-gray-400 mb-4">
              <svg
                className="w-24 h-24 mx-auto"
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
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {t('common.readyToAnalyze')}
            </h3>
            <p className="text-gray-600">{t('common.readyToAnalyzeDesc')}</p>
          </div>
        )}
      </main>

      {/* History Drawer */}
      <HistoryDrawer
        key={historyKey}
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onSelectItem={handleSelectHistoryItem}
      />

      {/* Footer */}
      <footer className="mt-16 py-6 text-center text-sm text-gray-500 border-t border-gray-200">
        <p>{t('common.footer')}</p>
        <p className="mt-1">
          {t('common.backendStatus')}: <span>{t(`common.status.${backendStatus}`)}</span>
        </p>
      </footer>
    </div>
  );
}

export default App;

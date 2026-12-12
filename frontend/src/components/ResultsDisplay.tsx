import { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import PredictionBadge from './PredictionBadge';
import ExplanationCard from './ExplanationCard';
import type { AnalyzedResult } from '../types';

// Recharts is large; load it only when results with a chart are shown.
const SHAPChart = lazy(() => import('./SHAPChart'));

interface ResultsDisplayProps {
  result: AnalyzedResult | null;
}

const ResultsDisplay = ({ result }: ResultsDisplayProps) => {
  const { t } = useTranslation();

  if (!result) return null;

  return (
    <div className="space-y-6 animate-fadeIn">
      <PredictionBadge prediction={result.prediction} confidence={result.confidence} />

      <ExplanationCard
        explanation={result.explanation}
        fallback={result.explanation_fallback === true}
      />

      <Suspense fallback={<p className="text-sm text-gray-500">{t('common.analyzing')}</p>}>
        <SHAPChart features={result.shap_features} />
      </Suspense>

      <div className="text-xs text-gray-400 text-center">
        {t('common.analysisComplete', {
          time: result.processing_time_ms || 0,
          version: result.model_version || 'Unknown',
        })}
      </div>
    </div>
  );
};

export default ResultsDisplay;

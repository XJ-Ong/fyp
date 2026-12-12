import { useTranslation } from 'react-i18next';
import { CheckCircle, AlertCircle } from 'lucide-react';

interface PredictionBadgeProps {
  prediction: string;
  confidence: number;
}

const PredictionBadge = ({ prediction, confidence }: PredictionBadgeProps) => {
  const { t } = useTranslation();
  const isAI = prediction === 'AI-generated';

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-2">{t('results.prediction')}</p>
          <div className="flex items-center gap-3">
            {isAI ? (
              <AlertCircle className="w-8 h-8 text-cg" />
            ) : (
              <CheckCircle className="w-8 h-8 text-or" />
            )}
            <div>
              <h3 className={`text-2xl font-bold ${isAI ? 'text-cg-dark' : 'text-or-dark'}`}>
                {isAI ? t('results.aiGenerated') : t('results.humanWritten')}
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {t('results.confidence')}: {(confidence * 100).toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className={`text-5xl font-bold ${isAI ? 'text-cg' : 'text-or'}`}>
            {(confidence * 100).toFixed(0)}%
          </div>
        </div>
      </div>

      {/* Confidence bar */}
      <div className="mt-4">
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              isAI ? 'bg-gradient-to-r from-cg-dark to-cg' : 'bg-gradient-to-r from-or-dark to-or'
            }`}
            style={{ width: `${confidence * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default PredictionBadge;

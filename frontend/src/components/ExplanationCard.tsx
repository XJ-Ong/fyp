import { useTranslation } from 'react-i18next';
import { Info } from 'lucide-react';

interface ExplanationCardProps {
  explanation: string;
  fallback?: boolean;
}

const ExplanationCard = ({ explanation, fallback = false }: ExplanationCardProps) => {
  const { t } = useTranslation();

  return (
    <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
      <div className="flex items-start gap-3">
        <Info className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('results.explanation')}</h3>
          <p className="text-gray-700 leading-relaxed">{explanation}</p>
          {fallback && (
            <p className="text-xs text-amber-700 mt-2">{t('results.fallbackNotice')}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExplanationCard;

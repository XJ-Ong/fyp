import { useTranslation } from 'react-i18next';
import { Info } from 'lucide-react';

interface ExplanationCardProps {
  explanation: string;
  fallback?: boolean;
}

const ExplanationCard = ({ explanation, fallback = false }: ExplanationCardProps) => {
  const { t } = useTranslation();

  return (
    <div className="bg-surface-muted rounded-xl p-6 border border-border">
      <div className="flex items-start gap-3">
        <Info className="h-6 w-6 text-primary-500 shrink-0 mt-1" />
        <div>
          <h3 className="text-lg font-semibold text-content mb-2">{t('results.explanation')}</h3>
          <p className="text-content leading-relaxed">{explanation}</p>
          {fallback && (
            <p className="text-xs text-amber-700 dark:text-amber-300 mt-2">
              {t('results.fallbackNotice')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExplanationCard;

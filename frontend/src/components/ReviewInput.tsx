import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Send } from 'lucide-react';
import { aiSamples, humanSamples } from '../data/sampleReviews';
import type { SampleReview } from '../data/sampleReviews';

interface ReviewInputProps {
  onAnalyze: (text: string) => void;
  isLoading: boolean;
  initialText?: string;
}

const ReviewInput = ({ onAnalyze, isLoading, initialText = '' }: ReviewInputProps) => {
  const { t } = useTranslation();
  const [text, setText] = useState(initialText);
  const [showSamples, setShowSamples] = useState(false);

  const handleSubmit = () => {
    if (text.trim().length >= 10) {
      onAnalyze(text);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSubmit();
    }
  };

  const selectSample = (sample: SampleReview) => {
    setText(sample.text);
    setShowSamples(false);
  };

  const renderSampleGroup = (samples: SampleReview[], label: string) => (
    <div>
      <p className="text-xs font-medium text-content-muted mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {samples.map((sample, index) => (
          <button
            key={sample.id}
            type="button"
            onClick={() => selectSample(sample)}
            title={sample.text}
            className="px-3 py-1.5 text-sm rounded-full border border-border bg-surface text-content hover:bg-primary-500 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {t('samples.example', { count: index + 1 })}
          </button>
        ))}
      </div>
    </div>
  );

  const isValid = text.trim().length >= 10;

  return (
    <div className="bg-surface rounded-xl shadow-lg p-6 border border-border">
      <div className="mb-4">
        <button
          type="button"
          onClick={() => setShowSamples((visible) => !visible)}
          disabled={isLoading}
          aria-expanded={showSamples}
          className="flex items-center gap-2 text-sm text-primary-500 hover:underline disabled:cursor-not-allowed disabled:text-content-muted focus:outline-none focus:ring-2 focus:ring-primary-500 rounded"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform ${showSamples ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
          {t('samples.title')}
        </button>

        {showSamples && (
          <div className="mt-3 p-3 rounded-lg bg-surface-muted border border-border space-y-3 animate-fadeIn">
            {renderSampleGroup(humanSamples, t('results.humanWritten'))}
            {renderSampleGroup(aiSamples, t('results.aiGenerated'))}
          </div>
        )}
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={t('input.placeholder')}
        disabled={isLoading}
        className="w-full h-48 p-4 border border-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-surface-muted disabled:text-content-muted bg-surface text-content"
      />
      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-content-muted">
          {text.length} {t('common.characters')}
          {text.length > 0 && text.length < 10 && (
            <span className="text-red-500 ml-2">{t('input.minLength')}</span>
          )}
        </div>
        <button
          onClick={handleSubmit}
          disabled={isLoading || !isValid}
          className="flex items-center gap-2 px-6 py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 disabled:bg-surface-muted disabled:text-content-muted disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              {t('input.analyzing')}
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              {t('input.analyzeButton')}
            </>
          )}
        </button>
      </div>
      <p className="text-xs text-content-muted mt-2">{t('common.tip')}</p>
    </div>
  );
};

export default ReviewInput;

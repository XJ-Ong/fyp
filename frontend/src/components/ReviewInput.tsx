import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Send } from 'lucide-react';

interface ReviewInputProps {
  onAnalyze: (text: string) => void;
  isLoading: boolean;
  initialText?: string;
}

const ReviewInput = ({ onAnalyze, isLoading, initialText = '' }: ReviewInputProps) => {
  const { t } = useTranslation();
  const [text, setText] = useState(initialText);

  const handleSubmit = () => {
    if (text.trim().length >= 10) {
      onAnalyze(text);
    }
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSubmit();
    }
  };

  const isValid = text.trim().length >= 10;

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder={t('input.placeholder')}
        disabled={isLoading}
        className="w-full h-48 p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
      />
      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-gray-500">
          {text.length} {t('common.characters')}
          {text.length > 0 && text.length < 10 && (
            <span className="text-red-500 ml-2">{t('input.minLength')}</span>
          )}
        </div>
        <button
          onClick={handleSubmit}
          disabled={isLoading || !isValid}
          className="flex items-center gap-2 px-6 py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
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
      <p className="text-xs text-gray-400 mt-2">{t('common.tip')}</p>
    </div>
  );
};

export default ReviewInput;

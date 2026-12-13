import type { AnalyzedResult, HistoryItem, StoredResult } from '../types';

const STORAGE_KEYS = {
  HISTORY: 'clearreview_history',
  LANGUAGE: 'clearreview_language',
};

const MAX_HISTORY = 50;

const isHistoryItem = (value: unknown): value is HistoryItem => {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.text === 'string' &&
    typeof item.result === 'object' &&
    item.result !== null
  );
};

export const getHistory = (): HistoryItem[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.HISTORY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isHistoryItem).map((item) => {
      const result = item.result as Partial<StoredResult>;
      return {
        ...item,
        result: {
          shap_features: result.shap_features ?? [],
          explanation: result.explanation ?? '',
          explanation_fallback: result.explanation_fallback === true,
          confidence_percent:
            result.confidence_percent ??
            (typeof item.confidence === 'number' ? `${(item.confidence * 100).toFixed(1)}%` : ''),
          processing_time_ms: result.processing_time_ms ?? 0,
          model_version: result.model_version ?? 'Unknown',
        },
      };
    });
  } catch (error) {
    console.error('Error reading history:', error);
    return [];
  }
};

export const addToHistory = (prediction: AnalyzedResult): HistoryItem | null => {
  try {
    const history = getHistory();
    const item: HistoryItem = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      text: prediction.text,
      textPreview: prediction.text.substring(0, 100) + (prediction.text.length > 100 ? '...' : ''),
      prediction: prediction.prediction,
      confidence: prediction.confidence,
      language: prediction.language,
      result: {
        shap_features: prediction.shap_features,
        explanation: prediction.explanation,
        explanation_fallback: prediction.explanation_fallback === true,
        confidence_percent: prediction.confidence_percent,
        processing_time_ms: prediction.processing_time_ms,
        model_version: prediction.model_version,
      },
    };
    history.unshift(item);
    const trimmedHistory = history.slice(0, MAX_HISTORY);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(trimmedHistory));
    return item;
  } catch (error) {
    console.error('Error adding to history:', error);
    return null;
  }
};

export const clearHistory = (): boolean => {
  try {
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
    return true;
  } catch (error) {
    console.error('Error clearing history:', error);
    return false;
  }
};

export const deleteHistoryItem = (id: string): boolean => {
  try {
    const history = getHistory();
    const filtered = history.filter((item) => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error deleting history item:', error);
    return false;
  }
};

export const getLanguage = (): string => {
  try {
    return localStorage.getItem(STORAGE_KEYS.LANGUAGE) || 'en';
  } catch {
    return 'en';
  }
};

export const setLanguage = (lang: string): boolean => {
  try {
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
    return true;
  } catch {
    return false;
  }
};

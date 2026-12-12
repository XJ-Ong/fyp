const STORAGE_KEYS = {
  HISTORY: 'clearreview_history',
  LANGUAGE: 'clearreview_language',
};

const MAX_HISTORY = 50;

export const getHistory = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.HISTORY);
    const parsed = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && item.id && item.text && item.result && typeof item.result === 'object')
      .map((item) => ({
        ...item,
        result: {
          ...item.result,
          processing_time_ms: item.result.processing_time_ms ?? 0,
          model_version: item.result.model_version ?? 'Unknown',
          confidence_percent:
            item.result.confidence_percent ??
            (typeof item.confidence === 'number' ? `${(item.confidence * 100).toFixed(1)}%` : ''),
        },
      }));
  } catch (error) {
    console.error('Error reading history:', error);
    return [];
  }
};

export const addToHistory = (prediction) => {
  try {
    const history = getHistory();
    const item = {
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

export const clearHistory = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
    return true;
  } catch (error) {
    console.error('Error clearing history:', error);
    return false;
  }
};

export const deleteHistoryItem = (id) => {
  try {
    const history = getHistory();
    const filtered = history.filter(item => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error deleting history item:', error);
    return false;
  }
};

export const getLanguage = () => {
  try {
    return localStorage.getItem(STORAGE_KEYS.LANGUAGE) || 'en';
  } catch {
    return 'en';
  }
};

export const setLanguage = (lang) => {
  try {
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
    return true;
  } catch {
    return false;
  }
};

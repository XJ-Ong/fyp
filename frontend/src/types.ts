export type Language = 'en' | 'ms' | 'zh' | 'ta';
export type ThemePreference = 'light' | 'dark' | 'system';
export type LlmLanguagePreference = 'auto' | Language;

export type BackendStatus = 'ok' | 'degraded' | 'unavailable' | 'not_configured';

export interface SHAPFeature {
  feature: string;
  value: number;
  type: 'CG' | 'OR';
}

export interface AnalysisResult {
  prediction: string;
  confidence: number;
  confidence_percent: string;
  shap_features: SHAPFeature[];
  explanation: string;
  explanation_fallback?: boolean;
  model_version: string;
  processing_time_ms: number;
}

export type AnalyzedResult = AnalysisResult & {
  text: string;
  language: Language;
};

export type StoredResult = Pick<
  AnalysisResult,
  | 'shap_features'
  | 'explanation'
  | 'explanation_fallback'
  | 'confidence_percent'
  | 'processing_time_ms'
  | 'model_version'
>;

export interface HealthResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  model_version: string;
  model_loaded: boolean;
  shap_loaded: boolean;
  gemini_available: boolean;
  gemini_status: BackendStatus;
  uptime_seconds: number;
}

export interface HealthFailure {
  status: 'unhealthy';
  error: string;
}

export interface HistoryItem {
  id: string;
  timestamp: string;
  text: string;
  textPreview: string;
  prediction: string;
  confidence: number;
  language: Language;
  result: StoredResult;
}

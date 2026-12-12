import axios from 'axios';
import i18n from '../i18n/config';
import type { AnalysisResult, HealthFailure, HealthResponse, Language } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 400) return i18n.t('errors.invalid');
    if (error.response?.status === 422) return i18n.t('errors.validation');
    if (error.response?.status === 500) return i18n.t('errors.server');
    if (error.code === 'ECONNABORTED') return i18n.t('errors.timeout');
    return i18n.t('errors.network');
  }
  return error instanceof Error ? error.message : String(error);
};

export const analyzeReview = async (
  text: string,
  language: Language = 'en',
): Promise<AnalysisResult> => {
  try {
    const response = await apiClient.post<AnalysisResult>('/api/analyze', { text, language });
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export const checkHealth = async (): Promise<HealthResponse | HealthFailure> => {
  try {
    const response = await apiClient.get<HealthResponse>('/api/health');
    return response.data;
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error instanceof Error ? error.message : String(error),
    };
  }
};

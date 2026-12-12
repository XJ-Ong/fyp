import axios from 'axios';
import i18n from '../i18n/config';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const analyzeReview = async (text, language = 'en') => {
  try {
    const response = await apiClient.post('/api/analyze', { text, language });
    return response.data;
  } catch (error) {
    if (error.response?.status === 400) {
      throw new Error(i18n.t('errors.invalid'));
    }
    if (error.response?.status === 422) {
      throw new Error(i18n.t('errors.validation'));
    }
    if (error.response?.status === 500) {
      throw new Error(i18n.t('errors.server'));
    }
    if (error.code === 'ECONNABORTED') {
      throw new Error(i18n.t('errors.timeout'));
    }
    throw new Error(i18n.t('errors.network'));
  }
};

export const checkHealth = async () => {
  try {
    const response = await apiClient.get('/api/health');
    return response.data;
  } catch (error) {
    return { status: 'unhealthy', error: error.message };
  }
};

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ i18n: { language: 'en' }, t: (key: string) => key }),
}));

vi.mock('./i18n/config', () => ({ default: {} }));

vi.mock('./services/api', () => ({
  analyzeReview: vi.fn(),
  checkHealth: vi.fn(() => Promise.resolve({ status: 'healthy' })),
}));

vi.mock('./services/storage', () => ({
  addToHistory: vi.fn(),
  getHistory: vi.fn(() => []),
  clearHistory: vi.fn(),
  deleteHistoryItem: vi.fn(),
  setLanguage: vi.fn(),
  getLanguage: vi.fn(() => 'en'),
}));

vi.mock('./components/Header', () => ({ default: () => null }));
vi.mock('./components/ReviewInput', () => ({ default: () => null }));
vi.mock('./components/ResultsDisplay', () => ({ default: () => null }));
vi.mock('./components/HistoryDrawer', () => ({ default: () => null }));
vi.mock('./components/LoadingSpinner', () => ({ default: () => null }));

import App from './App';

describe('App', () => {
  it('shows the backend status returned by the health endpoint', async () => {
    render(<App />);
    expect(await screen.findByText('common.status.ok')).toBeTruthy();
  });
});

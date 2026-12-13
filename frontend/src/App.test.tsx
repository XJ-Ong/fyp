import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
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

vi.mock('./services/preferences', () => ({
  getTheme: vi.fn(() => 'system'),
  setTheme: vi.fn(() => true),
  getLlmLanguage: vi.fn(() => 'en'),
  getLlmLanguagePreference: vi.fn(() => 'auto'),
  setLlmLanguage: vi.fn(() => true),
}));

vi.mock('./pages/AnalyzePage', () => ({ default: () => <div>analyze page</div> }));
vi.mock('./pages/HistoryPage', () => ({ default: () => <div>history page</div> }));
vi.mock('./pages/SettingsPage', () => ({ default: () => <div>settings page</div> }));
vi.mock('./pages/ResultDetailPage', () => ({ default: () => <div>result page</div> }));

import App from './App';

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

describe('App shell', () => {
  it('renders navigation and the analyze route', () => {
    renderAt('/');

    expect(screen.getByText('nav.analyze')).toBeTruthy();
    expect(screen.getByText('nav.history')).toBeTruthy();
    expect(screen.getByText('nav.settings')).toBeTruthy();
    expect(screen.getByText('analyze page')).toBeTruthy();
  });

  it('renders the settings route', () => {
    renderAt('/settings');
    expect(screen.getByText('settings page')).toBeTruthy();
  });

  it('redirects unknown paths to analyze', () => {
    renderAt('/does-not-exist');
    expect(screen.getByText('analyze page')).toBeTruthy();
  });
});

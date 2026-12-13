import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
}));

vi.mock('../services/storage', () => ({
  getHistory: vi.fn(() => []),
  clearHistory: vi.fn(),
  deleteHistoryItem: vi.fn(),
}));

vi.mock('../components/ResultsDisplay', () => ({
  default: ({ result }: { result: { prediction: string } }) => (
    <div>result-display:{result.prediction}</div>
  ),
}));

import * as storage from '../services/storage';
import type { HistoryItem } from '../types';
import ResultDetailPage from './ResultDetailPage';

const renderDetail = () =>
  render(
    <MemoryRouter initialEntries={['/results/item-1']}>
      <Routes>
        <Route path="/results/:id" element={<ResultDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );

beforeEach(() => {
  vi.mocked(storage.getHistory).mockReturnValue([]);
});

describe('ResultDetailPage', () => {
  it('shows a not-found state for an unknown id', () => {
    renderDetail();
    expect(screen.getByText('result.notFound')).toBeTruthy();
    expect(screen.getByText('result.backToHistory')).toBeTruthy();
  });

  it('rebuilds an AnalyzedResult from a stored history item', () => {
    vi.mocked(storage.getHistory).mockReturnValue([
      {
        id: 'item-1',
        timestamp: '2026-12-13T00:00:00.000Z',
        text: 'A long enough review text',
        textPreview: 'A long enough...',
        prediction: 'AI-generated',
        confidence: 0.9,
        language: 'en',
        result: {
          shap_features: [],
          explanation: 'Stored explanation',
          confidence_percent: '90.0%',
          processing_time_ms: 100,
          model_version: 'v1',
        },
      },
    ]);

    renderDetail();
    expect(screen.getByText('result-display:AI-generated')).toBeTruthy();
    expect(screen.getByText('result.title')).toBeTruthy();
  });

  it('renders a malformed stored item without crashing', () => {
    vi.mocked(storage.getHistory).mockReturnValue([
      {
        id: 'item-1',
        timestamp: 'not-a-date',
        text: 'A long enough review text',
        textPreview: 'A long enough...',
        prediction: 'AI-generated',
        confidence: 0.9,
        language: 'en',
        result: {},
      } as unknown as HistoryItem,
    ]);

    renderDetail();
    expect(screen.getByText('result-display:AI-generated')).toBeTruthy();
    expect(screen.getByText('result.title')).toBeTruthy();
  });
});

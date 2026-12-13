import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
}));

vi.mock('../services/storage', () => ({
  getHistory: vi.fn(() => []),
  clearHistory: vi.fn(() => true),
  deleteHistoryItem: vi.fn(() => true),
}));

import * as storage from '../services/storage';
import HistoryPage from './HistoryPage';

beforeEach(() => {
  vi.mocked(storage.getHistory).mockReturnValue([]);
  vi.mocked(storage.clearHistory).mockReturnValue(true);
  vi.mocked(storage.deleteHistoryItem).mockReturnValue(true);
});

describe('HistoryPage', () => {
  it('shows the empty state when there is no history', () => {
    render(
      <MemoryRouter>
        <HistoryPage />
      </MemoryRouter>,
    );
    expect(screen.getByText('history.empty')).toBeTruthy();
  });

  it('links each saved item to its result detail page', () => {
    vi.mocked(storage.getHistory).mockReturnValue([
      {
        id: 'item-7',
        timestamp: '2026-12-13T00:00:00.000Z',
        text: 'A long enough review text',
        textPreview: 'A long enough...',
        prediction: 'Human-written',
        confidence: 0.8,
        language: 'ms',
        result: {
          shap_features: [],
          explanation: 'x',
          confidence_percent: '80.0%',
          processing_time_ms: 50,
          model_version: 'v1',
        },
      },
    ]);

    render(
      <MemoryRouter>
        <HistoryPage />
      </MemoryRouter>,
    );

    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('/results/item-7');
    expect(screen.getByText('A long enough...')).toBeTruthy();
  });

  it('deletes a saved item', () => {
    vi.mocked(storage.getHistory).mockReturnValue([
      {
        id: 'item-7',
        timestamp: '2026-12-13T00:00:00.000Z',
        text: 'A long enough review text',
        textPreview: 'A long enough...',
        prediction: 'Human-written',
        confidence: 0.8,
        language: 'ms',
        result: {
          shap_features: [],
          explanation: 'x',
          confidence_percent: '80.0%',
          processing_time_ms: 50,
          model_version: 'v1',
        },
      },
    ]);

    render(
      <MemoryRouter>
        <HistoryPage />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByLabelText('history.delete'));

    expect(storage.deleteHistoryItem).toHaveBeenCalledWith('item-7');
  });

  it('clears history after confirmation', () => {
    window.confirm = vi.fn(() => true);
    vi.mocked(storage.getHistory).mockReturnValue([
      {
        id: 'item-7',
        timestamp: '2026-12-13T00:00:00.000Z',
        text: 'A long enough review text',
        textPreview: 'A long enough...',
        prediction: 'Human-written',
        confidence: 0.8,
        language: 'ms',
        result: {
          shap_features: [],
          explanation: 'x',
          confidence_percent: '80.0%',
          processing_time_ms: 50,
          model_version: 'v1',
        },
      },
    ]);

    render(
      <MemoryRouter>
        <HistoryPage />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByText('history.clear'));

    expect(window.confirm).toHaveBeenCalledWith('history.confirmClear');
    expect(storage.clearHistory).toHaveBeenCalled();
    expect(screen.getByText('history.empty')).toBeTruthy();
  });
});

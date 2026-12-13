import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../components/ReviewInput', () => ({
  default: ({ onAnalyze }: { onAnalyze: (text: string) => void }) => (
    <button type="button" onClick={() => onAnalyze('a valid review text')}>
      start analysis
    </button>
  ),
}));

vi.mock('../components/ResultsDisplay', () => ({
  default: ({ result }: { result: { prediction: string } }) => (
    <div>result-display:{result.prediction}</div>
  ),
}));

vi.mock('../components/LoadingSpinner', () => ({
  default: () => <div>loading</div>,
}));

vi.mock('../services/api', () => ({
  analyzeReview: vi.fn(),
}));

vi.mock('../services/preferences', () => ({
  getLlmLanguage: vi.fn(() => 'en'),
}));

vi.mock('../services/storage', () => ({
  addToHistory: vi.fn(),
}));

import { analyzeReview } from '../services/api';
import { getLlmLanguage } from '../services/preferences';
import { addToHistory } from '../services/storage';
import AnalyzePage from './AnalyzePage';

const renderAnalyze = () =>
  render(
    <MemoryRouter>
      <AnalyzePage />
    </MemoryRouter>,
  );

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getLlmLanguage).mockReturnValue('en');
  vi.mocked(analyzeReview).mockResolvedValue({
    prediction: 'Human-written',
    confidence: 0.9,
    confidence_percent: '90.0%',
    shap_features: [],
    explanation: 'Stored explanation',
    explanation_fallback: false,
    model_version: 'v1',
    processing_time_ms: 25,
  });
});

describe('AnalyzePage', () => {
  it('analyzes with the resolved LLM language and saves the full result', async () => {
    vi.mocked(getLlmLanguage).mockReturnValue('zh');
    renderAnalyze();

    fireEvent.click(screen.getByText('start analysis'));

    await waitFor(() => {
      expect(analyzeReview).toHaveBeenCalledWith('a valid review text', 'zh');
      expect(addToHistory).toHaveBeenCalledWith(
        expect.objectContaining({ text: 'a valid review text', language: 'zh' }),
      );
    });
    expect(screen.getByText('result-display:Human-written')).toBeTruthy();
  });

  it('shows the API error and hides the result when analysis fails', async () => {
    vi.mocked(analyzeReview).mockRejectedValueOnce(new Error('API down'));
    renderAnalyze();

    fireEvent.click(screen.getByText('start analysis'));

    await waitFor(() => {
      expect(screen.getByText('API down')).toBeTruthy();
    });
    expect(screen.queryByText(/result-display:/)).toBeNull();
    expect(addToHistory).not.toHaveBeenCalled();
  });
});

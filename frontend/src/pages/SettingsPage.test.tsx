import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const changeLanguage = vi.fn();

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage },
  }),
}));

vi.mock('../services/preferences', () => ({
  getTheme: vi.fn(() => 'system'),
  setTheme: vi.fn(() => true),
  getLlmLanguage: vi.fn(() => 'en'),
  getLlmLanguagePreference: vi.fn(() => 'auto'),
  setLlmLanguage: vi.fn(() => true),
}));

vi.mock('../services/storage', () => ({
  getHistory: vi.fn(() => [
    {
      id: 'a',
      timestamp: '2026-12-13T00:00:00.000Z',
      text: 'one',
      textPreview: 'one',
      prediction: 'AI-generated',
      confidence: 0.9,
      language: 'en',
      result: {
        shap_features: [],
        explanation: 'x',
        confidence_percent: '90.0%',
        processing_time_ms: 1,
        model_version: 'v1',
      },
    },
    {
      id: 'b',
      timestamp: '2026-12-13T00:00:00.000Z',
      text: 'two',
      textPreview: 'two',
      prediction: 'Human-written',
      confidence: 0.8,
      language: 'ms',
      result: {
        shap_features: [],
        explanation: 'y',
        confidence_percent: '80.0%',
        processing_time_ms: 2,
        model_version: 'v1',
      },
    },
  ]),
  clearHistory: vi.fn(() => true),
  deleteHistoryItem: vi.fn(() => true),
  setLanguage: vi.fn(() => true),
  getLanguage: vi.fn(() => 'en'),
  addToHistory: vi.fn(),
}));

import * as preferences from '../services/preferences';
import * as storage from '../services/storage';
import { ThemeProvider } from '../components/ThemeProvider';
import SettingsPage from './SettingsPage';

const renderSettings = () =>
  render(
    <MemoryRouter>
      <ThemeProvider>
        <SettingsPage />
      </ThemeProvider>
    </MemoryRouter>,
  );

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(preferences.getTheme).mockReturnValue('system');
  vi.mocked(preferences.getLlmLanguagePreference).mockReturnValue('auto');
  vi.mocked(storage.clearHistory).mockReturnValue(true);
});

describe('SettingsPage', () => {
  it('persists a selected theme', () => {
    renderSettings();
    const darkButton = screen.getByText('settings.themeDark');
    darkButton.click();
    expect(preferences.setTheme).toHaveBeenCalledWith('dark');
  });

  it('changes the UI language through i18next', () => {
    renderSettings();
    const uiSelect = screen.getByLabelText('settings.uiLanguage') as HTMLSelectElement;
    uiSelect.value = 'ta';
    uiSelect.dispatchEvent(new Event('change', { bubbles: true }));
    expect(changeLanguage).toHaveBeenCalledWith('ta');
    expect(storage.setLanguage).toHaveBeenCalledWith('ta');
  });

  it('stores an explicit LLM language without changing the UI language', () => {
    renderSettings();
    const llmSelect = screen.getByLabelText('settings.llmLanguage') as HTMLSelectElement;
    llmSelect.value = 'ms';
    llmSelect.dispatchEvent(new Event('change', { bubbles: true }));

    expect(preferences.setLlmLanguage).toHaveBeenCalledWith('ms');
    expect(changeLanguage).not.toHaveBeenCalled();
  });

  it('clears history after confirmation and shows zero saved analyses', async () => {
    window.confirm = vi.fn(() => true);
    renderSettings();

    expect(
      screen.getByText((_content, element) => element?.textContent === 'settings.savedAnalyses: 2'),
    ).toBeTruthy();
    screen.getByText('settings.clearHistory').click();

    await waitFor(() => {
      expect(storage.clearHistory).toHaveBeenCalled();
      expect(screen.getByText((_content, element) => {
        return element?.textContent === 'settings.savedAnalyses: 0';
      })).toBeTruthy();
    });
  });
});

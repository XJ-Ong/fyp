import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../services/preferences', () => ({
  getTheme: vi.fn(() => 'system' as const),
  setTheme: vi.fn(() => true),
  getLlmLanguage: vi.fn(() => 'en' as const),
  getLlmLanguagePreference: vi.fn(() => 'auto' as const),
  setLlmLanguage: vi.fn(() => true),
}));

import * as preferences from '../services/preferences';
import { ThemeProvider } from './ThemeProvider';
import { useTheme } from './useTheme';

let mediaChangeListener: ((event: MediaQueryListEvent) => void) | null = null;

const setMatchMedia = (matches: boolean) => {
  mediaChangeListener = null;
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addEventListener: vi.fn((_type: string, listener: EventListenerOrEventListenerObject) => {
      mediaChangeListener = listener as (event: MediaQueryListEvent) => void;
    }),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
};

const ThemeProbe = () => {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button onClick={() => setTheme('dark')} data-testid="probe">
      {resolvedTheme}
    </button>
  );
};

beforeEach(() => {
  document.documentElement.classList.remove('dark');
  vi.mocked(preferences.getTheme).mockReturnValue('system');
  setMatchMedia(false);
});

afterEach(() => {
  document.documentElement.classList.remove('dark');
  vi.clearAllMocks();
});

describe('ThemeProvider', () => {
  it('applies and removes the dark class on unmount', () => {
    vi.mocked(preferences.getTheme).mockReturnValue('dark');
    const { unmount } = render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(screen.getByTestId('probe').textContent).toBe('dark');

    unmount();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('persists an explicit theme change and updates the resolved theme', async () => {
    const { getByTestId } = render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(getByTestId('probe').textContent).toBe('light');
    fireEvent.click(getByTestId('probe'));

    await waitFor(() => {
      expect(preferences.setTheme).toHaveBeenCalledWith('dark');
      expect(getByTestId('probe').textContent).toBe('dark');
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });
  });

  it('reacts to system theme changes while set to system', async () => {
    const { getByTestId } = render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(getByTestId('probe').textContent).toBe('light');

    await act(async () => {
      mediaChangeListener?.({ matches: true } as MediaQueryListEvent);
    });

    expect(getByTestId('probe').textContent).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});

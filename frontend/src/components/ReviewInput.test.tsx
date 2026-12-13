import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

import ReviewInput from './ReviewInput';

describe('ReviewInput', () => {
  it('analyzes on Ctrl+Enter using keydown', () => {
    const onAnalyze = vi.fn();
    render(<ReviewInput onAnalyze={onAnalyze} isLoading={false} />);

    const textarea = screen.getByPlaceholderText('input.placeholder');
    fireEvent.change(textarea, { target: { value: 'a valid review text' } });
    fireEvent.keyDown(textarea, { key: 'Enter', ctrlKey: true });

    expect(onAnalyze).toHaveBeenCalledWith('a valid review text');
  });

  it('uses semantic muted styling for the disabled button', () => {
    render(<ReviewInput onAnalyze={vi.fn()} isLoading={false} />);

    const textarea = screen.getByPlaceholderText('input.placeholder');
    fireEvent.change(textarea, { target: { value: 'short' } });
    const button = screen.getByText('input.analyzeButton').closest('button') as HTMLButtonElement;

    expect(button.disabled).toBe(true);
    expect(button.className).toContain('disabled:bg-surface-muted');
    expect(button.className).toContain('disabled:text-content-muted');
    expect(button.className).not.toContain('disabled:bg-gray-300');
  });
});

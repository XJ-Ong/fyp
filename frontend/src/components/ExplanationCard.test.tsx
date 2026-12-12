import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

import ExplanationCard from './ExplanationCard';

describe('ExplanationCard', () => {
  it('shows a notice when the explanation came from a fallback template', () => {
    render(<ExplanationCard explanation="Template explanation" fallback />);
    expect(screen.getByText('results.fallbackNotice')).toBeTruthy();
  });

  it('hides the notice for a real LLM explanation', () => {
    render(<ExplanationCard explanation="Real explanation" fallback={false} />);
    expect(screen.queryByText('results.fallbackNotice')).toBeNull();
  });
});

import type { TFunction } from 'i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { formatSavedAt } from './formatDate';

const t = ((key: string) => key) as TFunction;

afterEach(() => {
  vi.restoreAllMocks();
});

describe('formatSavedAt', () => {
  it('uses the provided UI language as the date locale', () => {
    const toLocaleDateString = vi.spyOn(Date.prototype, 'toLocaleDateString');

    const result = formatSavedAt('2020-01-01T00:00:00.000Z', t, 'zh-CN');

    expect(toLocaleDateString).toHaveBeenCalledWith('zh-CN');
    expect(result).toBeTruthy();
  });
});

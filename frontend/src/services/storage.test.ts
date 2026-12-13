import { beforeEach, describe, expect, it } from 'vitest';
import { addToHistory, getHistory } from './storage';

beforeEach(() => {
  localStorage.clear();
});

describe('getHistory', () => {
  it('filters malformed entries and backfills missing result metadata', () => {
    localStorage.setItem(
      'clearreview_history',
      JSON.stringify([
        { id: 'bad' },
        {
          id: 'good',
          text: 'hello world',
          textPreview: 'hello',
          prediction: 'AI-generated',
          confidence: 0.9,
          language: 'en',
          result: {
            confidence_percent: '90.0%',
            explanation: 'x',
            shap_features: [],
          },
        },
      ]),
    );

    const history = getHistory();

    expect(history).toHaveLength(1);
    expect(history[0].result.processing_time_ms).toBe(0);
    expect(history[0].result.model_version).toBe('Unknown');
  });

  it('returns an empty list for corrupt JSON', () => {
    localStorage.setItem('clearreview_history', '{not json');
    expect(getHistory()).toEqual([]);
  });

  it('backfills a missing explanation fallback flag to false', () => {
    localStorage.setItem(
      'clearreview_history',
      JSON.stringify([
        {
          id: 'legacy',
          text: 'hello world',
          textPreview: 'hello',
          prediction: 'AI-generated',
          confidence: 0.9,
          language: 'en',
          result: {
            explanation: 'x',
            shap_features: [],
          },
        },
      ]),
    );

    expect(getHistory()[0].result.explanation_fallback).toBe(false);
  });
});

describe('addToHistory', () => {
  it('saves processing time and model version with the result', () => {
    addToHistory({
      text: 'hello world',
      prediction: 'Human-written',
      confidence: 0.8,
      confidence_percent: '80.0%',
      explanation: 'x',
      shap_features: [],
      language: 'en',
      processing_time_ms: 123,
      model_version: 'v1',
    });

    expect(getHistory()[0].result).toMatchObject({
      processing_time_ms: 123,
      model_version: 'v1',
    });
  });

  it('saves the explanation fallback flag with the result', () => {
    addToHistory({
      text: 'hello world',
      prediction: 'Human-written',
      confidence: 0.8,
      confidence_percent: '80.0%',
      explanation: 'x',
      explanation_fallback: true,
      shap_features: [],
      language: 'en',
      processing_time_ms: 12,
      model_version: 'v1',
    });

    expect(getHistory()[0].result.explanation_fallback).toBe(true);
  });
});

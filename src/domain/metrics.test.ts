import { describe, expect, it } from 'vitest';
import { computeAcwr, computeMetrics, computeRisk, computeWellnessScore, suggestStatus } from './metrics';
import type { DailyLoad } from './types';

const days = (values: number[]): DailyLoad[] => values.map((load, i) => ({ date: `d${i}`, load }));

describe('computeAcwr', () => {
  it('is 1.0 when the last week matches the last four weeks', () => {
    expect(computeAcwr(days(Array(28).fill(400))).acwr).toBe(1);
  });

  it('detects a spike when the last 7 days are double the usual load', () => {
    const loads = days([...Array(21).fill(400), ...Array(7).fill(800)]);
    // acute 800, chronic (21×400 + 7×800) / 28 = 500 → 1.6
    expect(computeAcwr(loads).acwr).toBe(1.6);
  });

  it('returns 0 instead of dividing by zero when there is no load', () => {
    expect(computeAcwr(days(Array(28).fill(0))).acwr).toBe(0);
  });
});

describe('computeWellnessScore', () => {
  it('scores a fresh, well-slept athlete 100 and an exhausted one 0', () => {
    expect(computeWellnessScore({ sleepHours: 9, soreness: 1, fatigue: 1 })).toBe(100);
    expect(computeWellnessScore({ sleepHours: 4, soreness: 5, fatigue: 5 })).toBe(0);
  });
});

describe('computeRisk', () => {
  it.each([
    [1.6, 90, 'high'], // load spike alone is enough
    [1.0, 45, 'high'], // poor readiness alone is enough
    [1.4, 90, 'moderate'],
    [0.6, 90, 'moderate'], // under-loaded
    [1.0, 65, 'moderate'],
    [1.0, 85, 'low'],
  ])('acwr %s + readiness %s → %s', (acwr, readiness, expected) => {
    expect(computeRisk(acwr, readiness)).toBe(expected);
  });
});

describe('computeMetrics + suggestStatus', () => {
  it('penalises readiness for a load spike and suggests reducing training', () => {
    const metrics = computeMetrics({
      loads: days([...Array(21).fill(400), ...Array(7).fill(900)]),
      wellness: { sleepHours: 8, soreness: 1, fatigue: 1 },
    });
    expect(metrics.readiness).toBeLessThan(100);
    expect(metrics.risk).toBe('high');
    expect(suggestStatus(metrics)).toBe('modified');
  });
});

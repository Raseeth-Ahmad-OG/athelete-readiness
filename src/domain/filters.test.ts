import { describe, expect, it } from 'vitest';
import { applyFilters, countByRisk, DEFAULT_FILTERS, parseFilters } from './filters';
import type { AthleteWithMetrics } from './types';

const athlete = (
  name: string,
  readiness: number,
  risk: AthleteWithMetrics['metrics']['risk'],
  position: AthleteWithMetrics['position'] = 'MID',
): AthleteWithMetrics => ({
  id: name,
  name,
  position,
  age: 24,
  status: 'full',
  wellness: { sleepHours: 8, soreness: 1, fatigue: 1 },
  loads: [],
  notes: [],
  metrics: { acuteLoad: 0, chronicLoad: 0, acwr: 1, readiness, risk },
});

const squad = [
  athlete('Mateo Silva', 80, 'low', 'FWD'),
  athlete('Aarav Mehta', 40, 'high', 'DEF'),
  athlete('Kenji Watanabe', 65, 'moderate'),
];

describe('applyFilters', () => {
  it('sorts the least-ready athletes first by default', () => {
    expect(applyFilters(squad, DEFAULT_FILTERS).map((a) => a.name)).toEqual([
      'Aarav Mehta',
      'Kenji Watanabe',
      'Mateo Silva',
    ]);
  });

  it('combines a case-insensitive search with other filters', () => {
    expect(applyFilters(squad, { ...DEFAULT_FILTERS, query: 'KENJI' })).toHaveLength(1);
    expect(applyFilters(squad, { ...DEFAULT_FILTERS, query: 'a', position: 'DEF' }).map((a) => a.name)).toEqual([
      'Aarav Mehta',
    ]);
  });

  it('filters by risk and does not mutate the input array', () => {
    const copy = [...squad];
    applyFilters(squad, { ...DEFAULT_FILTERS, sort: 'name' });
    expect(squad).toEqual(copy);
    expect(applyFilters(squad, { ...DEFAULT_FILTERS, risk: 'high' })).toHaveLength(1);
  });

  it('counts athletes per risk level', () => {
    expect(countByRisk(squad)).toEqual({ high: 1, moderate: 1, low: 1 });
  });
});

describe('parseFilters', () => {
  it('ignores unknown values coming from a hand-edited URL', () => {
    const f = parseFilters(new URLSearchParams('risk=banana&position=DEF&sort=hack'));
    expect(f.risk).toBe('all');
    expect(f.position).toBe('DEF');
    expect(f.sort).toBe('readiness');
  });
});

import type { AthleteWithMetrics, Position, RiskLevel, TrainingStatus } from './types';

export type SortKey = 'readiness' | 'acwr' | 'name';
export type SortDir = 'asc' | 'desc';

export interface RosterFilters {
  query: string;
  risk: RiskLevel | 'all';
  position: Position | 'all';
  status: TrainingStatus | 'all';
  sort: SortKey;
  dir: SortDir;
}

/** Default view: the riskiest athletes first, because that is the coach's first question. */
export const DEFAULT_FILTERS: RosterFilters = {
  query: '',
  risk: 'all',
  position: 'all',
  status: 'all',
  sort: 'readiness',
  dir: 'asc',
};

const ALLOWED: { [K in keyof RosterFilters]?: readonly string[] } = {
  risk: ['all', 'high', 'moderate', 'low'],
  position: ['all', 'GK', 'DEF', 'MID', 'FWD'],
  status: ['all', 'full', 'modified', 'rest'],
  sort: ['readiness', 'acwr', 'name'],
  dir: ['asc', 'desc'],
};

/** URLs are user input: ignore unknown values instead of crashing or showing nothing. */
export function parseFilters(params: URLSearchParams): RosterFilters {
  const result: Record<string, string> = { ...DEFAULT_FILTERS };
  for (const key of Object.keys(DEFAULT_FILTERS) as Array<keyof RosterFilters>) {
    const value = params.get(key);
    if (value === null) continue;
    const allowed = ALLOWED[key];
    if (!allowed || allowed.includes(value)) result[key] = value;
  }
  return result as unknown as RosterFilters;
}

const compare: Record<SortKey, (a: AthleteWithMetrics, b: AthleteWithMetrics) => number> = {
  readiness: (a, b) => a.metrics.readiness - b.metrics.readiness,
  acwr: (a, b) => a.metrics.acwr - b.metrics.acwr,
  name: (a, b) => a.name.localeCompare(b.name),
};

/** Pure function: easy to unit-test, easy to move to a server later. */
export function applyFilters(athletes: AthleteWithMetrics[], f: RosterFilters): AthleteWithMetrics[] {
  const query = f.query.trim().toLowerCase();
  const result = athletes.filter(
    (a) =>
      (query === '' || a.name.toLowerCase().includes(query)) &&
      (f.risk === 'all' || a.metrics.risk === f.risk) &&
      (f.position === 'all' || a.position === f.position) &&
      (f.status === 'all' || a.status === f.status),
  );
  const direction = f.dir === 'asc' ? 1 : -1;
  // Copy before sorting: never mutate data owned by the query cache.
  return [...result].sort((a, b) => compare[f.sort](a, b) * direction || a.name.localeCompare(b.name));
}

export function countByRisk(athletes: AthleteWithMetrics[]): Record<RiskLevel, number> {
  return athletes.reduce(
    (acc, a) => ({ ...acc, [a.metrics.risk]: acc[a.metrics.risk] + 1 }),
    { high: 0, moderate: 0, low: 0 } as Record<RiskLevel, number>,
  );
}

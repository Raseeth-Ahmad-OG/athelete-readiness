import type { Athlete, AthleteMetrics, DailyLoad, RiskLevel, TrainingStatus, Wellness } from './types';

/**
 * Thresholds live in one place so a sports scientist could tune them
 * without touching any UI code.
 */
export const THRESHOLDS = {
  acwrHigh: 1.5, // load spike: sharp increase vs. what the athlete is used to
  acwrElevated: 1.3,
  acwrLow: 0.8, // under-loaded: also a risk when load returns
  readinessHigh: 50, // below this → high risk
  readinessModerate: 70, // below this → moderate risk
} as const;

const round = (value: number, digits = 2) => {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
};

const average = (values: number[]) =>
  values.length === 0 ? 0 : values.reduce((sum, v) => sum + v, 0) / values.length;

/** Acute:chronic workload ratio (7-day average ÷ 28-day average). */
export function computeAcwr(loads: DailyLoad[]): { acute: number; chronic: number; acwr: number } {
  const acute = average(loads.slice(-7).map((d) => d.load));
  const chronic = average(loads.slice(-28).map((d) => d.load));
  const acwr = chronic === 0 ? 0 : acute / chronic;
  return { acute: Math.round(acute), chronic: Math.round(chronic), acwr: round(acwr) };
}

/** Wellness score 0–100. Sleep counts 40%, soreness 30%, fatigue 30%. */
export function computeWellnessScore({ sleepHours, soreness, fatigue }: Wellness): number {
  const sleep = Math.min(Math.max((sleepHours - 4) / 4, 0), 1); // 4h → 0, 8h+ → 1
  const sore = (5 - soreness) / 4; // 1 → 1, 5 → 0
  const fresh = (5 - fatigue) / 4;
  return Math.round((sleep * 0.4 + sore * 0.3 + fresh * 0.3) * 100);
}

/** Penalty (0–30) when the workload ratio leaves the "sweet spot" of 0.8–1.3. */
export function acwrPenalty(acwr: number): number {
  if (acwr > THRESHOLDS.acwrElevated) return Math.min(Math.round((acwr - THRESHOLDS.acwrElevated) * 60), 30);
  if (acwr < THRESHOLDS.acwrLow) return Math.min(Math.round((THRESHOLDS.acwrLow - acwr) * 40), 15);
  return 0;
}

export function computeRisk(acwr: number, readiness: number): RiskLevel {
  if (acwr > THRESHOLDS.acwrHigh || readiness < THRESHOLDS.readinessHigh) return 'high';
  if (
    acwr > THRESHOLDS.acwrElevated ||
    acwr < THRESHOLDS.acwrLow ||
    readiness < THRESHOLDS.readinessModerate
  ) {
    return 'moderate';
  }
  return 'low';
}

export function computeMetrics(athlete: Pick<Athlete, 'loads' | 'wellness'>): AthleteMetrics {
  const { acute, chronic, acwr } = computeAcwr(athlete.loads);
  const readiness = Math.max(0, computeWellnessScore(athlete.wellness) - acwrPenalty(acwr));
  return { acuteLoad: acute, chronicLoad: chronic, acwr, readiness, risk: computeRisk(acwr, readiness) };
}

export interface ChartPoint {
  date: string;
  load: number;
  acwr: number | null;
}

/**
 * Daily load plus the ACWR as it stood on that day. A ratio is only
 * meaningful once 28 days of history exist, so earlier days get `null`.
 */
export function rollingAcwr(loads: DailyLoad[]): ChartPoint[] {
  return loads.map((day, i) => {
    const history = loads.slice(0, i + 1);
    return {
      date: day.date,
      load: day.load,
      acwr: history.length >= 28 ? computeAcwr(history).acwr : null,
    };
  });
}

/**
 * A suggestion, never an automatic decision: the coach knows things the
 * data doesn't (match tomorrow, an athlete's history), so they choose.
 */
export function suggestStatus({ risk, readiness }: Pick<AthleteMetrics, 'risk' | 'readiness'>): TrainingStatus {
  if (readiness < 40) return 'rest';
  if (risk === 'high') return 'modified';
  return 'full';
}

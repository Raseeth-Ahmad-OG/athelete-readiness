export type Position = 'GK' | 'DEF' | 'MID' | 'FWD';

/** The coach's decision for today's session. */
export type TrainingStatus = 'full' | 'modified' | 'rest';

export type RiskLevel = 'high' | 'moderate' | 'low';

/** One day of training load. Load = session RPE (1–10) × minutes ("sRPE" method). */
export interface DailyLoad {
  date: string; // ISO date, e.g. "2026-12-08"
  load: number;
}

/** Self-reported morning wellness questionnaire. */
export interface Wellness {
  sleepHours: number; // hours slept last night
  soreness: number; // 1 (none) – 5 (severe)
  fatigue: number; // 1 (fresh) – 5 (exhausted)
}

export interface CoachNote {
  id: string;
  createdAt: string; // ISO timestamp
  status: TrainingStatus;
  text: string;
}

/** Raw record as returned by the (mock) API. */
export interface Athlete {
  id: string;
  name: string;
  position: Position;
  age: number;
  status: TrainingStatus;
  wellness: Wellness;
  loads: DailyLoad[]; // last 42 days, oldest first (28 for the ratio + 14 to chart its trend)
  notes: CoachNote[]; // newest first
}

/** Values derived from the raw record. Never stored, always computed. */
export interface AthleteMetrics {
  acuteLoad: number; // average daily load, last 7 days
  chronicLoad: number; // average daily load, last 28 days
  acwr: number; // acute:chronic workload ratio
  readiness: number; // 0–100
  risk: RiskLevel;
}

export type AthleteWithMetrics = Athlete & { metrics: AthleteMetrics };

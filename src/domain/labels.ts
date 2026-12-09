import type { Position, RiskLevel, TrainingStatus } from './types';

export const POSITION_LABEL: Record<Position, string> = {
  GK: 'Goalkeeper',
  DEF: 'Defender',
  MID: 'Midfielder',
  FWD: 'Forward',
};

export const STATUS_LABEL: Record<TrainingStatus, string> = {
  full: 'Full training',
  modified: 'Modified',
  rest: 'Rest',
};

export const STATUS_HELP: Record<TrainingStatus, string> = {
  full: 'Train with the group at full intensity.',
  modified: 'Reduced volume or intensity; no high-speed running.',
  rest: 'No training today. Recovery only.',
};

export const RISK_LABEL: Record<RiskLevel, string> = {
  high: 'High risk',
  moderate: 'Monitor',
  low: 'Ready',
};

import { RISK_LABEL, STATUS_LABEL } from '../domain/labels';
import type { RiskLevel, TrainingStatus } from '../domain/types';
import styles from './Badge.module.css';

const RISK_ICON: Record<RiskLevel, string> = { high: '▲', moderate: '●', low: '✓' };

/** Colour + icon + text, so risk is readable without colour vision. */
export function RiskBadge({ risk }: { risk: RiskLevel }) {
  return (
    <span className={`${styles.badge} ${styles[risk]}`}>
      <span aria-hidden="true">{RISK_ICON[risk]}</span>
      {RISK_LABEL[risk]}
    </span>
  );
}

export function StatusBadge({ status }: { status: TrainingStatus }) {
  return <span className={`${styles.badge} ${styles.status} ${styles[`status_${status}`]}`}>{STATUS_LABEL[status]}</span>;
}

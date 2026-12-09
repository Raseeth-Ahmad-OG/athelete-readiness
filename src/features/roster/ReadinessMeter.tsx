import type { RiskLevel } from '../../domain/types';
import styles from './Roster.module.css';

/** Number first (for scanning), bar second (for comparing at a glance). */
export function ReadinessMeter({ value, risk }: { value: number; risk: RiskLevel }) {
  return (
    <div className={styles.meter}>
      <span className={`${styles.meterValue} num`}>{value}</span>
      <span className={styles.meterTrack} aria-hidden="true">
        <span className={`${styles.meterFill} ${styles[`fill_${risk}`]}`} style={{ width: `${value}%` }} />
      </span>
    </div>
  );
}

import { RISK_LABEL } from '../../domain/labels';
import type { RiskLevel } from '../../domain/types';
import styles from './Roster.module.css';

interface Props {
  counts: Record<RiskLevel, number>;
  activeRisk: RiskLevel | 'all';
  onSelect: (risk: RiskLevel | 'all') => void;
}

const ORDER: RiskLevel[] = ['high', 'moderate', 'low'];

/** Counts double as quick filters: one click to see only the high-risk group. */
export function SummaryTiles({ counts, activeRisk, onSelect }: Props) {
  return (
    <div className={styles.tiles} role="group" aria-label="Filter by risk level">
      {ORDER.map((risk) => {
        const active = activeRisk === risk;
        return (
          <button
            key={risk}
            type="button"
            className={`${styles.tile} ${styles[`tile_${risk}`]}`}
            aria-pressed={active}
            onClick={() => onSelect(active ? 'all' : risk)}
          >
            <span className={`${styles.tileCount} num`}>{counts[risk]}</span>
            <span className={styles.tileLabel}>{RISK_LABEL[risk]}</span>
          </button>
        );
      })}
    </div>
  );
}

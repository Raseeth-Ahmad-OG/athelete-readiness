import { Link, useLocation } from 'react-router';
import { RiskBadge, StatusBadge } from '../../components/Badge';
import { POSITION_LABEL } from '../../domain/labels';
import type { AthleteWithMetrics } from '../../domain/types';
import { ReadinessMeter } from './ReadinessMeter';
import styles from './Roster.module.css';

/**
 * Small screens get cards instead of a squeezed table: a coach on the
 * training pitch checks this on a phone. Sorting still works from the URL.
 */
export function RosterCards({ athletes }: { athletes: AthleteWithMetrics[] }) {
  const location = useLocation();
  return (
    <ul className={styles.cards}>
      {athletes.map((a) => (
        <li key={a.id}>
          <Link to={`/athletes/${a.id}`} state={{ from: location.search }} className={styles.card}>
            <span className={styles.cardTop}>
              <span>
                <span className={styles.cardName}>{a.name}</span>
                <span className={styles.meta}>{POSITION_LABEL[a.position]}</span>
              </span>
              <RiskBadge risk={a.metrics.risk} />
            </span>
            <span className={styles.cardStats}>
              <span>
                <span className={styles.statLabel}>Readiness</span>
                <ReadinessMeter value={a.metrics.readiness} risk={a.metrics.risk} />
              </span>
              <span>
                <span className={styles.statLabel}>ACWR</span>
                <span className="num">{a.metrics.acwr.toFixed(2)}</span>
              </span>
              <StatusBadge status={a.status} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

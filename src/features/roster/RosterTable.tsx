import { memo } from 'react';
import { Link, useLocation } from 'react-router';
import { RiskBadge, StatusBadge } from '../../components/Badge';
import type { RosterFilters, SortKey } from '../../domain/filters';
import { POSITION_LABEL } from '../../domain/labels';
import type { AthleteWithMetrics } from '../../domain/types';
import { ReadinessMeter } from './ReadinessMeter';
import styles from './Roster.module.css';

interface Props {
  athletes: AthleteWithMetrics[];
  sort: SortKey;
  dir: RosterFilters['dir'];
  onSort: (patch: Partial<RosterFilters>) => void;
}

/** memo: the table only re-renders when its rows or sort actually change. */
export const RosterTable = memo(function RosterTable({ athletes, sort, dir, onSort }: Props) {
  const location = useLocation();

  const header = (key: SortKey, label: string, className?: string) => {
    const active = sort === key;
    const nextDir = active && dir === 'asc' ? 'desc' : 'asc';
    return (
      <th scope="col" className={className} aria-sort={active ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
        <button type="button" className={styles.sortButton} onClick={() => onSort({ sort: key, dir: nextDir })}>
          {label}
          <span aria-hidden="true" className={styles.sortIcon}>
            {active ? (dir === 'asc' ? '↑' : '↓') : '↕'}
          </span>
        </button>
      </th>
    );
  };

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <caption className="visually-hidden">Squad readiness. Select a column heading to sort.</caption>
        <thead>
          <tr>
            {header('name', 'Athlete')}
            {header('readiness', 'Readiness')}
            {header('acwr', 'Load ratio (ACWR)', styles.right)}
            <th scope="col">Risk</th>
            <th scope="col">Today’s status</th>
          </tr>
        </thead>
        <tbody>
          {athletes.map((a) => (
            <tr key={a.id}>
              <th scope="row" className={styles.nameCell}>
                {/* Carry the current filters so "Back" returns to the same view. */}
                <Link to={`/athletes/${a.id}`} state={{ from: location.search }} className={styles.nameLink}>
                  {a.name}
                </Link>
                <span className={styles.meta}>{POSITION_LABEL[a.position]}</span>
              </th>
              <td>
                <ReadinessMeter value={a.metrics.readiness} risk={a.metrics.risk} />
              </td>
              <td className={`${styles.right} num`}>{a.metrics.acwr.toFixed(2)}</td>
              <td>
                <RiskBadge risk={a.metrics.risk} />
              </td>
              <td>
                <StatusBadge status={a.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});

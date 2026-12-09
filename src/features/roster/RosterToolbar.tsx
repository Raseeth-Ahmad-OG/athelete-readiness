import { useEffect, useId, useState } from 'react';
import type { RosterFilters } from '../../domain/filters';
import { POSITION_LABEL, RISK_LABEL, STATUS_LABEL } from '../../domain/labels';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import styles from './Roster.module.css';

interface Props {
  filters: RosterFilters;
  onChange: (patch: Partial<RosterFilters>) => void;
  onReset: () => void;
  isFiltered: boolean;
}

export function RosterToolbar({ filters, onChange, onReset, isFiltered }: Props) {
  const id = useId();

  // The input updates instantly; the URL (and the filtering) updates after
  // the coach stops typing, so we don't re-filter on every keystroke.
  const [query, setQuery] = useState(filters.query);
  const debouncedQuery = useDebouncedValue(query, 200);

  useEffect(() => {
    if (debouncedQuery !== filters.query) onChange({ query: debouncedQuery });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to the debounced value
  }, [debouncedQuery]);

  // Keep the input in sync when filters are cleared from elsewhere.
  useEffect(() => {
    setQuery(filters.query);
  }, [filters.query]);

  return (
    <div className={styles.toolbar}>
      <div className={`${styles.field} ${styles.search}`}>
        <label htmlFor={`${id}-q`}>Search</label>
        <input
          id={`${id}-q`}
          type="search"
          placeholder="Athlete name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor={`${id}-risk`}>Risk</label>
        <select
          id={`${id}-risk`}
          value={filters.risk}
          onChange={(e) => onChange({ risk: e.target.value as RosterFilters['risk'] })}
        >
          <option value="all">All levels</option>
          {(['high', 'moderate', 'low'] as const).map((r) => (
            <option key={r} value={r}>
              {RISK_LABEL[r]}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label htmlFor={`${id}-pos`}>Position</label>
        <select
          id={`${id}-pos`}
          value={filters.position}
          onChange={(e) => onChange({ position: e.target.value as RosterFilters['position'] })}
        >
          <option value="all">All positions</option>
          {(Object.keys(POSITION_LABEL) as Array<keyof typeof POSITION_LABEL>).map((p) => (
            <option key={p} value={p}>
              {POSITION_LABEL[p]}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label htmlFor={`${id}-status`}>Today’s status</label>
        <select
          id={`${id}-status`}
          value={filters.status}
          onChange={(e) => onChange({ status: e.target.value as RosterFilters['status'] })}
        >
          <option value="all">Any status</option>
          {(Object.keys(STATUS_LABEL) as Array<keyof typeof STATUS_LABEL>).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </div>

      {isFiltered && (
        <button type="button" className={`btn ${styles.reset}`} onClick={onReset}>
          Clear filters
        </button>
      )}
    </div>
  );
}

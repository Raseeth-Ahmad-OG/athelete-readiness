import { useMemo } from 'react';
import { StateMessage } from '../../components/StateMessage';
import { Skeleton } from '../../components/Skeleton';
import { applyFilters, countByRisk } from '../../domain/filters';
import { useAthletes } from '../../hooks/useAthletes';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useRosterFilters } from '../../hooks/useRosterFilters';
import { RosterCards } from './RosterCards';
import { RosterTable } from './RosterTable';
import { RosterToolbar } from './RosterToolbar';
import { SummaryTiles } from './SummaryTiles';
import styles from './Roster.module.css';

/**
 * Container component: owns data fetching and filter state, and passes
 * plain props down. Children are presentational and easy to test alone.
 */
export function RosterPage() {
  const { data: athletes, isPending, isError, error, refetch, isFetching } = useAthletes();
  const { filters, setFilters, resetFilters, isFiltered } = useRosterFilters();
  const isNarrow = useMediaQuery('(max-width: 760px)');

  const visible = useMemo(() => (athletes ? applyFilters(athletes, filters) : []), [athletes, filters]);
  const counts = useMemo(() => countByRisk(athletes ?? []), [athletes]);

  return (
    <section aria-labelledby="roster-title" className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 id="roster-title">Today’s readiness</h1>
          <p className={styles.sub}>Review flagged athletes and set each one’s training status before the session.</p>
        </div>
      </header>

      {isPending ? (
        <Skeleton rows={8} label="Loading squad" />
      ) : isError ? (
        <StateMessage
          tone="error"
          title="Couldn’t load the squad"
          action={
            <button className="btn" onClick={() => refetch()} disabled={isFetching}>
              {isFetching ? 'Retrying…' : 'Try again'}
            </button>
          }
        >
          {error.message}
        </StateMessage>
      ) : athletes.length === 0 ? (
        <StateMessage title="No athletes in this squad yet">
          Athletes appear here once they are added to the squad.
        </StateMessage>
      ) : (
        <>
          <SummaryTiles counts={counts} activeRisk={filters.risk} onSelect={(risk) => setFilters({ risk })} />
          <RosterToolbar filters={filters} onChange={setFilters} onReset={resetFilters} isFiltered={isFiltered} />

          <p className={styles.resultCount} role="status" aria-live="polite">
            Showing {visible.length} of {athletes.length} athletes
          </p>

          {visible.length === 0 ? (
            <StateMessage
              title="No athletes match these filters"
              action={
                <button className="btn" onClick={resetFilters}>
                  Clear filters
                </button>
              }
            >
              Try a different name, or widen the risk or position filter.
            </StateMessage>
          ) : isNarrow ? (
            <RosterCards athletes={visible} />
          ) : (
            <RosterTable athletes={visible} sort={filters.sort} dir={filters.dir} onSort={setFilters} />
          )}
        </>
      )}
    </section>
  );
}

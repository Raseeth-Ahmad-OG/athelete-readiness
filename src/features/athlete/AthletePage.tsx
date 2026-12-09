import { Link, useLocation, useParams } from 'react-router';
import { ApiError } from '../../api/athletesApi';
import { RiskBadge } from '../../components/Badge';
import { Skeleton } from '../../components/Skeleton';
import { StateMessage } from '../../components/StateMessage';
import { POSITION_LABEL } from '../../domain/labels';
import { useAthlete } from '../../hooks/useAthletes';
import { CoachNotes } from './CoachNotes';
import { LoadChart } from './LoadChart';
import { MetricGrid } from './MetricGrid';
import { StatusForm } from './StatusForm';
import styles from './Athlete.module.css';

export default function AthletePage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const backTo = `/${(location.state as { from?: string } | null)?.from ?? ''}`;
  const { data: athlete, isPending, isError, error, refetch, isFetching } = useAthlete(id);

  const backLink = (
    <Link to={backTo} className={styles.back}>
      <span aria-hidden="true">←</span> Back to squad
    </Link>
  );

  if (isPending) {
    return (
      <div className={styles.page}>
        {backLink}
        <Skeleton rows={4} label="Loading athlete" />
      </div>
    );
  }

  if (isError) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className={styles.page}>
        {backLink}
        <StateMessage
          tone="error"
          title={notFound ? 'Athlete not found' : 'Couldn’t load this athlete'}
          action={
            notFound ? undefined : (
              <button className="btn" onClick={() => refetch()} disabled={isFetching}>
                {isFetching ? 'Retrying…' : 'Try again'}
              </button>
            )
          }
        >
          {notFound ? 'They may have been removed from the squad.' : error.message}
        </StateMessage>
      </div>
    );
  }

  const { metrics } = athlete;

  return (
    <article className={styles.page} aria-labelledby="athlete-name">
      {backLink}

      <header className={styles.header}>
        <div>
          <h1 id="athlete-name">{athlete.name}</h1>
          <p className={styles.meta}>
            {POSITION_LABEL[athlete.position]} · Age {athlete.age}
          </p>
        </div>
        <RiskBadge risk={metrics.risk} />
      </header>

      <div className={styles.layout}>
        <div className={styles.main}>
          <MetricGrid metrics={metrics} wellness={athlete.wellness} />
          <LoadChart loads={athlete.loads} />
        </div>
        <aside className={styles.side} aria-label="Training decision">
          {/* key: reset the form's local state when switching athletes */}
          <StatusForm key={athlete.id} athlete={athlete} />
          <CoachNotes notes={athlete.notes} />
        </aside>
      </div>
    </article>
  );
}

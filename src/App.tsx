import { lazy, Suspense } from 'react';
import { Link, Route, Routes } from 'react-router';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Skeleton } from './components/Skeleton';
import { StateMessage } from './components/StateMessage';
import { RosterPage } from './features/roster/RosterPage';
import styles from './App.module.css';

// The detail page carries the charting library, so it is loaded only when
// a coach opens an athlete. The roster (first screen) stays light.
const AthletePage = lazy(() => import('./features/athlete/AthletePage'));

const today = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

export default function App() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className={styles.topbar}>
        <div className={styles.inner}>
          <Link to="/" className={styles.brand}>
            <span className={styles.logo} aria-hidden="true">
              R
            </span>
            Readiness Board
          </Link>
          <span className={styles.date}>{today}</span>
        </div>
      </header>
      <main id="main" className={styles.inner} tabIndex={-1}>
        <ErrorBoundary>
          <Suspense fallback={<Skeleton rows={4} />}>
            <Routes>
              <Route path="/" element={<RosterPage />} />
              <Route path="/athletes/:id" element={<AthletePage />} />
              <Route
                path="*"
                element={
                  <StateMessage title="Page not found" action={<Link to="/">Go to the squad</Link>}>
                    This address doesn’t match any screen.
                  </StateMessage>
                }
              />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
    </>
  );
}

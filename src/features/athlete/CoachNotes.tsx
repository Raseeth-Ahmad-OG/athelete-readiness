import { STATUS_LABEL } from '../../domain/labels';
import type { CoachNote } from '../../domain/types';
import styles from './Athlete.module.css';

const formatTime = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export function CoachNotes({ notes }: { notes: CoachNote[] }) {
  return (
    <section aria-labelledby="notes-title" className={styles.card}>
      <h2 id="notes-title" className={styles.cardTitle}>
        Decision history
      </h2>
      {notes.length === 0 ? (
        <p className={styles.empty}>No decisions recorded yet.</p>
      ) : (
        <ol className={styles.notes}>
          {notes.map((n) => (
            <li key={n.id}>
              <p className={styles.noteHead}>
                <strong>{STATUS_LABEL[n.status]}</strong> · <time dateTime={n.createdAt}>{formatTime(n.createdAt)}</time>
              </p>
              {n.text && <p className={styles.noteText}>{n.text}</p>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

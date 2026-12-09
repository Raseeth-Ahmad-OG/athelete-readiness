import { useId, useState, type FormEvent } from 'react';
import { STATUS_HELP, STATUS_LABEL } from '../../domain/labels';
import { suggestStatus } from '../../domain/metrics';
import type { AthleteWithMetrics, TrainingStatus } from '../../domain/types';
import { useUpdateStatus } from '../../hooks/useAthletes';
import styles from './Athlete.module.css';

const OPTIONS: TrainingStatus[] = ['full', 'modified', 'rest'];

/**
 * The one action that changes app state. Business rule: reducing an
 * athlete's training needs a reason, so the medical staff can see why.
 */
export function StatusForm({ athlete }: { athlete: AthleteWithMetrics }) {
  const id = useId();
  const [status, setStatus] = useState<TrainingStatus>(athlete.status);
  const [note, setNote] = useState('');
  const [showNoteError, setShowNoteError] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');
  const mutation = useUpdateStatus();

  const suggestion = suggestStatus(athlete.metrics);
  // A reason is needed only when *changing* to a reduced status.
  const noteRequired = status !== 'full' && status !== athlete.status;
  const unchanged = status === athlete.status && note.trim() === '';

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (noteRequired && note.trim() === '') {
      setShowNoteError(true);
      return;
    }
    setSavedMessage('');
    mutation.mutate(
      { id: athlete.id, status, note },
      {
        onSuccess: () => {
          setNote('');
          setShowNoteError(false);
          setSavedMessage(`Saved. ${athlete.name} is set to “${STATUS_LABEL[status]}”.`);
        },
      },
    );
  }

  return (
    <section aria-labelledby={`${id}-title`} className={styles.card}>
      <h2 id={`${id}-title`} className={styles.cardTitle}>
        Today’s training status
      </h2>

      <p className={styles.suggestion}>
        Suggested from today’s data: <strong>{STATUS_LABEL[suggestion]}</strong>
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <fieldset className={styles.options}>
          <legend className="visually-hidden">Training status</legend>
          {OPTIONS.map((option) => (
            <label key={option} className={styles.option}>
              <input
                type="radio"
                name={`${id}-status`}
                value={option}
                checked={status === option}
                onChange={() => setStatus(option)}
                aria-describedby={`${id}-${option}-help`}
              />
              <span>
                <span className={styles.optionLabel}>
                  {STATUS_LABEL[option]}
                  {option === athlete.status && <span className={styles.current}> (current)</span>}
                </span>
                <span id={`${id}-${option}-help`} className={styles.optionHelp}>
                  {STATUS_HELP[option]}
                </span>
              </span>
            </label>
          ))}
        </fieldset>

        <div className={styles.noteField}>
          <label htmlFor={`${id}-note`}>
            Note for staff {noteRequired ? <span>(required)</span> : <span>(optional)</span>}
          </label>
          <textarea
            id={`${id}-note`}
            rows={3}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              if (e.target.value.trim()) setShowNoteError(false);
            }}
            aria-invalid={showNoteError || undefined}
            aria-describedby={showNoteError ? `${id}-note-error` : undefined}
            placeholder="e.g. Hamstring tightness, no sprinting today"
          />
          {showNoteError && (
            <p id={`${id}-note-error`} className={styles.fieldError}>
              Add a short reason when reducing training.
            </p>
          )}
        </div>

        <button type="submit" className="btn btn-primary" disabled={unchanged || mutation.isPending}>
          {mutation.isPending ? 'Saving…' : 'Save status'}
        </button>

        {/* Announced to screen readers without moving focus. */}
        <div aria-live="polite" className={styles.formFeedback}>
          {savedMessage && !mutation.isPending && <p className={styles.success}>{savedMessage}</p>}
        </div>
        {mutation.isError && (
          <p role="alert" className={styles.fieldError}>
            Not saved: {mutation.error.message} The previous status has been restored.
          </p>
        )}
      </form>
    </section>
  );
}

import styles from './Skeleton.module.css';

/**
 * Placeholder shaped like the content that is coming, so the layout
 * doesn't jump when data arrives. Screen readers get one clear message.
 */
export function Skeleton({ rows = 6, label = 'Loading' }: { rows?: number; label?: string }) {
  return (
    <div role="status" aria-live="polite" className={styles.wrap}>
      <span className="visually-hidden">{label}…</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={styles.row} aria-hidden="true" />
      ))}
    </div>
  );
}

import type { ReactNode } from 'react';
import styles from './StateMessage.module.css';

interface Props {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  tone?: 'neutral' | 'error';
}

/**
 * One component for empty and error states, so every "nothing to show"
 * moment looks and behaves the same: explain what happened, offer a way out.
 */
export function StateMessage({ title, children, action, tone = 'neutral' }: Props) {
  return (
    <div className={`${styles.box} ${tone === 'error' ? styles.error : ''}`} role={tone === 'error' ? 'alert' : 'status'}>
      <p className={styles.title}>{title}</p>
      {children && <p className={styles.body}>{children}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}

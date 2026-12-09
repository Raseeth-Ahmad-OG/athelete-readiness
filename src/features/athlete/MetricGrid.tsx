import { THRESHOLDS } from '../../domain/metrics';
import type { AthleteMetrics, Wellness } from '../../domain/types';
import styles from './Athlete.module.css';

function acwrHint(acwr: number) {
  if (acwr > THRESHOLDS.acwrHigh) return 'Sharp spike vs. normal load';
  if (acwr > THRESHOLDS.acwrElevated) return 'Above normal load';
  if (acwr < THRESHOLDS.acwrLow) return 'Under-loaded';
  return 'Within normal range (0.8–1.3)';
}

const scale = (n: number) => `${n} / 5`;

export function MetricGrid({ metrics, wellness }: { metrics: AthleteMetrics; wellness: Wellness }) {
  const items = [
    { label: 'Readiness', value: String(metrics.readiness), hint: 'Out of 100' },
    { label: 'Load ratio (ACWR)', value: metrics.acwr.toFixed(2), hint: acwrHint(metrics.acwr) },
    { label: '7-day avg load', value: String(metrics.acuteLoad), hint: `28-day avg: ${metrics.chronicLoad}` },
    { label: 'Sleep', value: `${wellness.sleepHours} h`, hint: 'Last night' },
    { label: 'Soreness', value: scale(wellness.soreness), hint: '1 = none, 5 = severe' },
    { label: 'Fatigue', value: scale(wellness.fatigue), hint: '1 = fresh, 5 = exhausted' },
  ];

  return (
    <section aria-labelledby="metrics-title" className={styles.card}>
      <h2 id="metrics-title" className={styles.cardTitle}>
        Today’s numbers
      </h2>
      <dl className={styles.metrics}>
        {items.map((m) => (
          <div key={m.label} className={styles.metric}>
            <dt>{m.label}</dt>
            <dd className={`${styles.metricValue} num`}>{m.value}</dd>
            <dd className={styles.metricHint}>{m.hint}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

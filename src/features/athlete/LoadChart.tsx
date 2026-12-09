import { useMemo } from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { rollingAcwr, THRESHOLDS } from '../../domain/metrics';
import type { DailyLoad } from '../../domain/types';
import styles from './Athlete.module.css';

const DAYS_SHOWN = 14;
const shortDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

export function LoadChart({ loads }: { loads: DailyLoad[] }) {
  // Compute over the full history, then show only the last two weeks.
  const data = useMemo(() => rollingAcwr(loads).slice(-DAYS_SHOWN), [loads]);
  const first = data[0]?.acwr ?? 0;
  const last = data[data.length - 1]?.acwr ?? 0;
  const trend = last > first + 0.05 ? 'rising' : last < first - 0.05 ? 'falling' : 'stable';

  return (
    <section aria-labelledby="chart-title" className={styles.card}>
      <h2 id="chart-title" className={styles.cardTitle}>
        Training load, last {DAYS_SHOWN} days
      </h2>
      <figure className={styles.figure}>
        {/* Charts are invisible to screen readers, so the key insight is also written out. */}
        <figcaption className={styles.chartSummary}>
          Load ratio went from {first.toFixed(2)} to {last.toFixed(2)} ({trend}). The shaded band is the normal range,{' '}
          {THRESHOLDS.acwrLow}–{THRESHOLDS.acwrElevated}.
        </figcaption>
        <div className={styles.chart} aria-hidden="true">
          <ResponsiveContainer width="100%" height={260}>
            <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="date" tickFormatter={shortDate} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} interval="preserveStartEnd" />
              <YAxis yAxisId="load" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
              <YAxis yAxisId="acwr" orientation="right" domain={[0, 2.2]} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
              <ReferenceArea yAxisId="acwr" y1={THRESHOLDS.acwrLow} y2={THRESHOLDS.acwrElevated} fill="var(--risk-low)" fillOpacity={0.08} />
              <Tooltip
                labelFormatter={(label) => shortDate(String(label))}
                contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 6 }}
              />
              <Bar yAxisId="load" dataKey="load" name="Daily load (sRPE)" fill="var(--accent)" fillOpacity={0.35} radius={[3, 3, 0, 0]} />
              <Line yAxisId="acwr" dataKey="acwr" name="ACWR" stroke="var(--accent)" strokeWidth={2} dot={false} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <details className={styles.dataTable}>
          <summary>Show chart data as a table</summary>
          <table>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Load</th>
                <th scope="col">ACWR</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.date}>
                  <td>{shortDate(d.date)}</td>
                  <td className="num">{d.load}</td>
                  <td className="num">{d.acwr?.toFixed(2) ?? '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </figure>
    </section>
  );
}

import { useEffect, useState } from 'react';
import type { LinkTreeData } from '../../types/qr';
import { getVectorIcon } from '../../lib/icon-registry';
import { detectLink } from '../../lib/link-detect';
import { fetchStats, type PageStats } from '../../lib/stats';
import type { DeployedLinkTree } from '../../lib/supabase-trees';
import { cardClass } from '../../ui/controls';

const PERIODS = [7, 30, 90];

type State = { status: 'loading' | 'error' | 'setup' } | { status: 'ready'; stats: PageStats };

/** Views per day. The line above the bars reads out the day being pointed at. */
function DayBars({ days }: { days: PageStats['days'] }) {
  const [active, setActive] = useState<number | null>(null);
  const busiest = Math.max(0, ...days.map((d) => d.views));
  const max = busiest || 1;
  const shown = active === null ? null : days[active];
  return (
    <div>
      <p className="mb-2 h-5 text-[13px] text-zinc-700 dark:text-zinc-300">
        {shown ? `${shown.day}: ${shown.views} views, ${shown.clicks} clicks` : busiest ? `Views per day, busiest day ${busiest}` : 'No visits in this period yet'}
      </p>
      <div aria-hidden="true" className="flex h-24 border-b border-zinc-300 dark:border-zinc-700" onPointerLeave={() => setActive(null)}>
        {days.map((d, i) => (
          <div
            key={d.day}
            onPointerEnter={() => setActive(i)}
            onPointerDown={() => setActive(i)}
            className="flex h-full min-w-0 flex-1 items-end justify-center px-px"
          >
            {d.views > 0 && (
              <div
                className={`w-full max-w-6 rounded-t bg-emerald-600 ${active !== null && active !== i ? 'opacity-50' : ''}`}
                style={{ height: `${Math.max(4, (d.views / max) * 100)}%` }}
              />
            )}
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="mt-1 flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
        <span>{days[0]?.day.slice(5)}</span>
        <span>{days.at(-1)?.day.slice(5)}</span>
      </div>
      <details className="mt-2 text-[13px]">
        <summary className="flex h-10 w-fit cursor-pointer items-center underline">Show as a table</summary>
        <div className="max-h-56 overflow-y-auto">
          <table className="w-full tabular-nums">
            <thead>
              <tr className="text-xs text-zinc-600 dark:text-zinc-400">
                <th className="py-1 text-start font-medium">Day</th>
                <th className="py-1 text-end font-medium">Views</th>
                <th className="py-1 text-end font-medium">Clicks</th>
              </tr>
            </thead>
            <tbody>
              {[...days].reverse().map((d) => (
                <tr key={d.day} className="border-t border-zinc-200 dark:border-zinc-800">
                  <td className="py-1">{d.day}</td>
                  <td className="py-1 text-end">{d.views}</td>
                  <td className="py-1 text-end">{d.clicks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

export function StatsCard({ page, data }: { page: DeployedLinkTree; data: LinkTreeData }) {
  const [period, setPeriod] = useState(30);
  const [loaded, setLoaded] = useState<{ key: string; state: State } | null>(null);
  const key = `${page.id}:${period}`;

  useEffect(() => {
    let cancelled = false;
    fetchStats(page.id, page.editToken, period)
      .then((stats): State => (stats ? { status: 'ready', stats } : { status: 'setup' }))
      .catch((): State => ({ status: 'error' }))
      .then((state) => !cancelled && setLoaded({ key, state }));
    return () => {
      cancelled = true;
    };
  }, [key, page.id, page.editToken, period]);

  const state: State = loaded?.key === key ? loaded.state : { status: 'loading' };
  const rows =
    state.status === 'ready'
      ? [
          ...data.links.map((l) => ({ id: l.id, name: l.title.trim() || l.contact?.name || detectLink(l.url).title || l.url })),
          ...(data.socials ?? []).map((s) => ({ id: s.id, name: getVectorIcon(s.icon).label })),
        ]
          .map((row) => ({ ...row, clicks: state.stats.items[row.id] ?? 0 }))
          .filter((row) => row.clicks > 0)
          .sort((a, b) => b.clicks - a.clicks)
      : [];

  return (
    <section aria-label="Visits" className={`${cardClass} p-4`}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">Visits</h2>
        <select
          aria-label="Period"
          value={period}
          onChange={(e) => setPeriod(Number(e.target.value))}
          className="h-10 rounded-lg border border-zinc-300 bg-white px-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        >
          {PERIODS.map((days) => (
            <option key={days} value={days}>
              Last {days} days
            </option>
          ))}
        </select>
      </div>

      {state.status === 'loading' && <div className="h-36 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />}
      {state.status === 'error' && (
        <p className="text-sm text-zinc-700 dark:text-zinc-300">Visits did not load. Check your connection.</p>
      )}
      {state.status === 'setup' && (
        <p className="text-sm text-zinc-700 dark:text-zinc-300">
          Counting is not switched on yet. Run <code className="font-mono text-[13px]">supabase/qraft-stats.sql</code> once in the
          Supabase SQL editor.
        </p>
      )}
      {state.status === 'ready' && (
        <div className="space-y-4">
          <dl className="grid grid-cols-3 gap-3">
            {[
              ['Views', state.stats.views],
              ['Clicks', state.stats.clicks],
              ['Clicks per view', state.stats.views ? Math.round((state.stats.clicks / state.stats.views) * 10) / 10 : 0],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-zinc-600 dark:text-zinc-400">{label}</dt>
                <dd className="text-2xl font-semibold tabular-nums">{value.toLocaleString()}</dd>
              </div>
            ))}
          </dl>
          <DayBars days={state.stats.days} />
          {rows.length > 0 && (
            <ul className="space-y-2">
              {rows.map((row) => (
                <li key={row.id} className="text-sm">
                  <div className="flex justify-between gap-3">
                    <span dir="auto" className="truncate">
                      {row.name}
                    </span>
                    <span className="tabular-nums">{row.clicks.toLocaleString()}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div className="h-full rounded-full bg-emerald-600" style={{ width: `${(row.clicks / rows[0].clicks) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Daily totals only. Nothing about your visitors is stored, and your own visits from this browser are not counted.
          </p>
        </div>
      )}
    </section>
  );
}

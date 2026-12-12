import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, Eye, MousePointerClick, Clock, Smartphone, Monitor, Tablet } from 'lucide-react';
import { useAnalytics, exportCsv, type AnalyticsResult } from '@/lib/analytics';
import { CardSkeleton, EmptyState } from '@/components/ui';
import { useToast } from '@/lib/toast';
import { formatNumber } from '@/lib/utils';

const RANGES = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
];

const DEVICE_COLORS: Record<string, string> = {
  mobile: '#829BFF',
  desktop: '#73D9F5',
  tablet: '#A5D8F5',
  unknown: '#C5D3E2',
};

const DEVICE_ICONS: Record<string, typeof Smartphone> = { mobile: Smartphone, desktop: Monitor, tablet: Tablet, unknown: Smartphone };

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { name?: string; value?: number }[]; label?: string | number }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-white/80 bg-white/80 px-3 py-1.5 text-xs shadow-card backdrop-blur-md dark:border-white/10 dark:bg-ink-900/90">
      <span className="font-semibold text-ink-900 dark:text-white">{label}</span>
      <span className="ml-2 text-ink-500 dark:text-ink-300">{formatNumber(payload[0].value ?? 0)} scans</span>
    </div>
  );
}

export function AnalyticsPage() {
  const [days, setDays] = useState(30);
  const { data, loading } = useAnalytics(days);
  const { toast } = useToast();

  const byDay = useMemo(() => (data?.by_day ?? []).map((d) => ({ ...d, label: d.day.slice(5) })), [data]);
  const byHour = useMemo(() => (data?.by_hour ?? []).map((h) => ({ ...h, label: `${String(h.hour).padStart(2, '0')}:00` })), [data]);
  const peakHour = useMemo(() => {
    const hours = data?.by_hour ?? [];
    if (hours.length === 0) return null;
    return hours.reduce((a, b) => (b.scans > a.scans ? b : a));
  }, [data]);

  function handleExport() {
    if (!data) return;
    const rows = data.by_day.map((d) => ({ date: d.day, scans: d.scans }));
    exportCsv(rows, `qrflow-analytics-${days}d.csv`);
    toast('CSV report downloaded.', 'success');
  }

  if (loading) {
    return (
      <div>
        <div className="skeleton h-8 w-48 rounded-lg" />
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="mt-4">
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (!data || data.total_scans === 0) {
    return (
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink-900 dark:text-white">Analytics</h1>
        <div className="mt-6">
          <EmptyState
            icon={<MousePointerClick size={26} />}
            title="No scans yet"
            description="Once people start scanning your QR codes, privacy-friendly analytics will appear here — no personal data is ever collected."
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold text-ink-900 dark:text-white">Analytics</h1>
        <div className="flex items-center gap-2">
          <div className="glass-soft flex rounded-xl p-0.5" role="tablist" aria-label="Date range">
            {RANGES.map((r) => (
              <button
                key={r.days}
                role="tab"
                aria-selected={days === r.days}
                onClick={() => setDays(r.days)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200 ${
                  days === r.days
                    ? 'bg-gradient-to-r from-primary-500 to-accent-400 text-ink-950 shadow-cyan-glow'
                    : 'text-ink-500 hover:text-ink-800 dark:text-ink-300 dark:hover:text-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <button onClick={handleExport} className="btn-secondary">
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={<MousePointerClick size={18} />} label="Total scans" value={formatNumber(data.total_scans)} />
        <StatCard icon={<Eye size={18} />} label="Unique visitors (est.)" value={formatNumber(data.unique_visitors)} />
        <StatCard
          icon={<Clock size={18} />}
          label="Peak hour"
          value={peakHour ? `${String(peakHour.hour).padStart(2, '0')}:00` : '—'}
        />
        <StatCard
          icon={<Smartphone size={18} />}
          label="Top device"
          value={data.by_device[0]?.device ?? '—'}
        />
      </div>

      <div className="card mt-5 p-5">
        <h2 className="font-display font-bold text-ink-900 dark:text-white">Scans over time</h2>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={byDay} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-ink-200 dark:text-ink-800" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="currentColor" className="text-ink-400" interval="preserveStartEnd" minTickGap={24} />
              <YAxis tick={{ fontSize: 11 }} stroke="currentColor" className="text-ink-400" allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} />
              <Line type="monotone" dataKey="scans" stroke="#73D9F5" strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: '#829BFF' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-display font-bold text-ink-900 dark:text-white">Devices</h2>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.by_device} dataKey="scans" nameKey="device" innerRadius="55%" outerRadius="80%" paddingAngle={3}>
                  {data.by_device.map((entry) => (
                    <Cell key={entry.device} fill={DEVICE_COLORS[entry.device] ?? '#C5D3E2'} stroke="rgba(255,255,255,0.85)" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-4">
            {data.by_device.map((d) => {
              const Icon = DEVICE_ICONS[d.device] ?? Smartphone;
              return (
                <span key={d.device} className="flex items-center gap-1.5 text-sm text-ink-600 dark:text-ink-300">
                  <span className="h-2.5 w-2.5 rounded-full shadow-cyan-glow" style={{ background: DEVICE_COLORS[d.device] ?? '#C5D3E2' }} />
                  <Icon size={14} className="text-ink-400" />
                  {d.device} · {formatNumber(d.scans)}
                </span>
              );
            })}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-display font-bold text-ink-900 dark:text-white">Scans by hour of day</h2>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byHour} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-ink-200 dark:text-ink-800" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} stroke="currentColor" className="text-ink-400" interval={2} />
                <YAxis tick={{ fontSize: 11 }} stroke="currentColor" className="text-ink-400" allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="scans" fill="#829BFF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card mt-5 p-5">
        <h2 className="font-display font-bold text-ink-900 dark:text-white">Most scanned QR codes</h2>
        {data.top_qrs.length === 0 ? (
          <p className="mt-3 text-sm text-ink-500 dark:text-ink-400">No scans in this period.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {data.top_qrs.map((qr, i) => {
              const max = data.top_qrs[0].scans || 1;
              return (
                <li key={qr.slug} className="flex items-center gap-3">
                  <span className="w-5 text-right text-sm font-semibold text-ink-400">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-900 dark:text-white">{qr.title}</p>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/60 dark:bg-white/10">
                      <div className="h-full rounded-full bg-gradient-to-r from-primary-400 to-accent-400 shadow-cyan-glow" style={{ width: `${(qr.scans / max) * 100}%` }} />
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-ink-700 dark:text-ink-300">{formatNumber(qr.scans)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 text-ink-400">
        {icon}
        <p className="text-xs font-medium uppercase tracking-wide">{label}</p>
      </div>
      <p className="mt-2 font-display text-xl font-extrabold text-ink-900 dark:text-white">{value}</p>
    </div>
  );
}

export type { AnalyticsResult };

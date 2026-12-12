import { Link } from 'react-router-dom';
import { PlusCircle, QrCode as QrIcon, BarChart3, ArrowUpRight, Eye } from 'lucide-react';
import { useMyQrCodes, useAnalytics } from '@/lib/analytics';
import { useAuth } from '@/lib/auth';
import { CardSkeleton, RowSkeleton, EmptyState } from '@/components/ui';
import { QrCard } from '@/components/qr-card';
import { getPlan } from '@/lib/plans';
import { formatNumber } from '@/lib/utils';

export function DashboardPage() {
  const { codes, loading, refresh } = useMyQrCodes();
  const { data: analytics, loading: analyticsLoading } = useAnalytics(30);
  const { profile } = useAuth();
  const plan = getPlan(profile?.plan);
  const firstName = (profile?.full_name ?? '').split(' ')[0] || 'there';

  const stats = [
    { label: 'Total scans', value: analytics?.total_scans ?? 0, icon: QrIcon, loading: analyticsLoading, to: '/dashboard/analytics' },
    { label: 'Unique visitors (30d)', value: analytics?.unique_visitors ?? 0, icon: Eye, loading: analyticsLoading, to: '/dashboard/analytics' },
    { label: 'QR codes', value: codes.length, icon: PlusCircle, loading, to: '/dashboard/codes' },
    { label: 'Plan limit', value: plan.qrLimit, icon: BarChart3, loading: false, to: '/pricing' },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink-900 dark:text-white">Hi {firstName}</h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">Here's how your QR codes are performing.</p>
        </div>
        <Link to="/dashboard/qr/new" className="btn-primary">
          <PlusCircle size={16} /> New QR code
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, loading: busy, to }) => (
          <Link key={label} to={to} className="card card-hover group p-5">
            {busy ? (
              <div className="skeleton h-8 w-16 rounded-md" />
            ) : (
              <p className="font-display text-2xl font-extrabold text-ink-900 dark:text-white">{formatNumber(value)}</p>
            )}
            <p className="mt-1 flex items-center gap-1 text-sm text-ink-500 dark:text-ink-400">
              {label}
              <ArrowUpRight size={13} className="opacity-0 transition-opacity group-hover:opacity-100" />
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">Recent QR codes</h2>
          <Link to="/dashboard/codes" className="text-sm font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400">
            View all
          </Link>
        </div>
        <div className="mt-3 space-y-3">
          {loading ? (
            <>
              <RowSkeleton />
              <RowSkeleton />
            </>
          ) : codes.length === 0 ? (
            <EmptyState
              icon={<QrIcon size={26} />}
              title="No QR codes yet"
              description="Create your first dynamic QR code — it stays scannable forever, even when you change where it points."
              action={
                <Link to="/dashboard/qr/new" className="btn-primary">
                  <PlusCircle size={16} /> Create your first QR code
                </Link>
              }
            />
          ) : (
            codes.slice(0, 4).map((qr) => <QrCard key={qr.id} qr={qr} onChanged={refresh} />)
          )}
        </div>
      </div>
    </div>
  );
}

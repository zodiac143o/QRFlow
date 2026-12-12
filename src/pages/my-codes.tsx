import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, QrCode as QrIcon, Search } from 'lucide-react';
import { useMyQrCodes } from '@/lib/analytics';
import { RowSkeleton, EmptyState } from '@/components/ui';
import { QrCard } from '@/components/qr-card';
import { getPlan } from '@/lib/plans';
import { useAuth } from '@/lib/auth';

export function MyCodesPage() {
  const { codes, loading, refresh } = useMyQrCodes();
  const { profile } = useAuth();
  const plan = getPlan(profile?.plan);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'newest' | 'scans'>('newest');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? codes.filter((c) => c.title.toLowerCase().includes(q) || c.destination_url.toLowerCase().includes(q) || c.slug.includes(q))
      : codes;
    return [...filtered].sort((a, b) => (sort === 'scans' ? b.scan_count - a.scan_count : a.created_at < b.created_at ? 1 : -1));
  }, [codes, query, sort]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink-900 dark:text-white">My QR codes</h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            {codes.length} of {plan.qrLimit} used on the {plan.name} plan.
          </p>
        </div>
        <Link to="/dashboard/qr/new" className="btn-primary">
          <PlusCircle size={16} /> New QR code
        </Link>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            className="input pl-10"
            placeholder="Search by name, link or short code…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search QR codes"
          />
        </div>
        <select
          className="input sm:w-44"
          value={sort}
          onChange={(e) => setSort(e.target.value as 'newest' | 'scans')}
          aria-label="Sort QR codes"
        >
          <option value="newest">Newest first</option>
          <option value="scans">Most scans</option>
        </select>
      </div>

      <div className="mt-5 space-y-3">
        {loading ? (
          <>
            <RowSkeleton />
            <RowSkeleton />
            <RowSkeleton />
          </>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<QrIcon size={26} />}
            title={query ? 'No matches' : 'No QR codes yet'}
            description={query ? 'Try a different search term.' : 'Create your first dynamic QR code and point it anywhere.'}
            action={
              !query && (
                <Link to="/dashboard/qr/new" className="btn-primary">
                  <PlusCircle size={16} /> Create QR code
                </Link>
              )
            }
          />
        ) : (
          visible.map((qr) => <QrCard key={qr.id} qr={qr} onChanged={refresh} />)
        )}
      </div>
    </div>
  );
}

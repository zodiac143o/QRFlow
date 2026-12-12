import { Link } from 'react-router-dom';

/** Geometric silver + cyan brand symbol */
export function BrandMark({ size = 36, glow = true }: { size?: number; glow?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden
      className={glow ? 'drop-shadow-[0_4px_14px_rgba(115,217,245,0.45)]' : ''}
      style={{ flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="bm-silver" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F8FCFF" />
          <stop offset="0.45" stopColor="#C5D3E2" />
          <stop offset="0.62" stopColor="#8CA3B8" />
          <stop offset="0.85" stopColor="#E2EBF4" />
          <stop offset="1" stopColor="#F8FCFF" />
        </linearGradient>
        <linearGradient id="bm-cyan" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A9EAFB" />
          <stop offset="1" stopColor="#73D9F5" />
        </linearGradient>
      </defs>
      <rect x="1.5" y="1.5" width="37" height="37" rx="11" fill="rgba(255,255,255,0.35)" stroke="rgba(255,255,255,0.85)" strokeWidth="1.2" />
      <rect x="7" y="7" width="11" height="11" rx="3" fill="url(#bm-silver)" />
      <rect x="10.2" y="10.2" width="4.6" height="4.6" rx="1.2" fill="rgba(255,255,255,0.95)" />
      <rect x="22" y="7" width="11" height="11" rx="3" fill="url(#bm-silver)" />
      <rect x="25.2" y="10.2" width="4.6" height="4.6" rx="1.2" fill="rgba(255,255,255,0.95)" />
      <rect x="7" y="22" width="11" height="11" rx="3" fill="url(#bm-silver)" />
      <rect x="10.2" y="25.2" width="4.6" height="4.6" rx="1.2" fill="rgba(255,255,255,0.95)" />
      <rect x="22" y="22" width="5" height="5" rx="1.5" fill="url(#bm-silver)" />
      <rect x="28.5" y="22" width="4.5" height="4.5" rx="1.5" fill="url(#bm-cyan)" />
      <rect x="22" y="28.5" width="4.5" height="4.5" rx="1.5" fill="url(#bm-cyan)" />
      <rect x="28.5" y="28.5" width="4.5" height="4.5" rx="1.5" fill="url(#bm-silver)" opacity="0.7" />
    </svg>
  );
}

export function Logo({
  to = '/',
  compact = false,
  size = 'md',
}: {
  to?: string;
  compact?: boolean;
  size?: 'md' | 'lg';
}) {
  const mark = size === 'lg' ? 44 : 36;
  const text = size === 'lg' ? 'text-2xl' : 'text-lg';
  return (
    <Link to={to} className="group flex items-center gap-3" aria-label="QRFlow home">
      <BrandMark size={mark} />
      {!compact && (
        <span
          className={`font-brand font-bold tracking-[0.22em] chrome-text transition-transform duration-300 group-hover:scale-[1.02] ${text}`}
        >
          QRFLOW
        </span>
      )}
    </Link>
  );
}

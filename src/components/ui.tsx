import { Loader2 } from 'lucide-react';

export function Spinner({ className = 'h-5 w-5' }: { className?: string }) {
  return <Loader2 className={`animate-spin ${className}`} />;
}

export function FullPageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="glass glass-edge flex h-16 w-16 items-center justify-center">
        <Spinner className="h-7 w-7 text-accent-500" />
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="glass p-5">
      <div className="skeleton h-5 w-1/3 rounded-md" />
      <div className="skeleton mt-4 h-8 w-1/2 rounded-md" />
      <div className="skeleton mt-4 h-3 w-2/3 rounded-md" />
    </div>
  );
}

export function RowSkeleton() {
  return (
    <div className="glass flex items-center gap-4 p-4">
      <div className="skeleton h-14 w-14 rounded-xl" />
      <div className="flex-1">
        <div className="skeleton h-4 w-1/3 rounded-md" />
        <div className="skeleton mt-2 h-3 w-1/2 rounded-md" />
      </div>
      <div className="skeleton h-8 w-16 rounded-lg" />
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="glass glass-edge relative flex flex-col items-center overflow-hidden px-6 py-14 text-center">
      <div className="pointer-events-none absolute -top-10 left-1/2 h-32 w-72 -translate-x-1/2 rounded-full bg-accent-400/20 blur-2xl" />
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-white/85 bg-white/50 text-accent-500 shadow-card dark:border-white/10 dark:bg-white/10 dark:text-accent-400">
        {icon}
      </div>
      <h3 className="relative mt-4 font-display text-lg font-bold text-ink-900 dark:text-white">{title}</h3>
      <p className="relative mt-1 max-w-sm text-sm text-ink-500 dark:text-ink-300">{description}</p>
      {action && <div className="relative mt-5">{action}</div>}
    </div>
  );
}

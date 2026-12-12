import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { BrandMark } from '@/components/logo';
import { Spinner } from '@/components/ui';

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      {/* ambient glows */}
      <div className="pointer-events-none absolute -top-20 left-1/2 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-accent-400/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-96 rounded-full bg-primary-500/15 blur-3xl" />

      <Link
        to="/"
        className="btn-ghost relative mb-7 -ml-2"
      >
        <ArrowLeft size={16} /> Back to home
      </Link>
      <div className="relative flex items-center gap-3">
        <BrandMark size={42} />
        <span className="font-brand text-2xl font-bold tracking-[0.22em] chrome-text">QRFLOW</span>
      </div>
      <div className="relative mt-8 w-full max-w-md">
        <div className="glass glass-edge p-6 sm:p-8">
          <h1 className="font-display text-xl font-bold text-ink-900 dark:text-white">{title}</h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <div className="mt-4 text-center text-sm text-ink-500 dark:text-ink-300">{footer}</div>
      </div>
    </div>
  );
}

export function PasswordInput({
  value,
  onChange,
  placeholder = '••••••••',
  autoFocus,
  autoComplete,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  autoComplete?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        className="input pr-10"
        value={value}
        placeholder={placeholder}
        autoFocus={autoFocus}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 transition-colors hover:text-ink-600 dark:hover:text-ink-200"
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

export function SubmitButton({ loading, label }: { loading: boolean; label: string }) {
  return (
    <button type="submit" className="btn-primary w-full" disabled={loading}>
      {loading && <Spinner className="h-4 w-4" />}
      {label}
    </button>
  );
}

export function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="rounded-xl border border-red-200/80 bg-red-50/80 px-3.5 py-2.5 text-sm text-red-700 backdrop-blur-md dark:border-red-500/25 dark:bg-red-950/50 dark:text-red-200">
      {message}
    </p>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { QrCode as QrIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { qrUrl } from '@/lib/types';

/**
 * Fallback redirect page. QR codes normally resolve through the redirect edge
 * function (permanent URL), but if the app is later hosted at a custom domain
 * and codes are printed pointing at /r/<slug> on that domain, this page handles
 * the lookup and forwards the visitor to the same edge function.
 */
export function InAppRedirectPage() {
  const { slug } = useParams<{ slug: string }>();
  const [status, setStatus] = useState<'loading' | 'notfound' | 'error'>('loading');
  const forwarded = useRef(false);

  useEffect(() => {
    if (forwarded.current) return;
    forwarded.current = true;
    void (async () => {
      if (!slug || !/^[a-z0-9]{4,16}$/.test(slug)) {
        setStatus('notfound');
        return;
      }
      const { data, error } = await supabase
        .from('qr_codes')
        .select('slug')
        .eq('slug', slug)
        .maybeSingle();
      if (error) {
        setStatus('error');
        return;
      }
      if (!data) {
        setStatus('notfound');
        return;
      }
      // Forward to the canonical redirect endpoint.
      window.location.href = qrUrl(slug);
    })();
  }, [slug]);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="glass glass-edge w-full max-w-md p-10">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/85 bg-white/50 text-accent-500 shadow-card dark:border-white/10 dark:bg-white/10 dark:text-accent-400">
          <QrIcon size={24} />
        </span>
        {status === 'loading' && (
          <>
            <h1 className="mt-5 font-display text-xl font-bold text-ink-900 dark:text-white">Opening your link…</h1>
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">Resolving QR code destination.</p>
          </>
        )}
        {status === 'notfound' && (
          <>
            <h1 className="mt-5 font-display text-xl font-bold text-ink-900 dark:text-white">QR code not found</h1>
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">This QR code does not exist or has been deleted.</p>
          </>
        )}
        {status === 'error' && (
          <>
            <h1 className="mt-5 font-display text-xl font-bold text-ink-900 dark:text-white">Something went wrong</h1>
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">Could not resolve this QR code. Please try again.</p>
          </>
        )}
      </div>
    </div>
  );
}

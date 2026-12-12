import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Copy, Download, FileText, Image as ImageIcon, Upload, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/lib/toast';
import { qrUrl, fullStyle, isValidHttpUrl, DEFAULT_STYLE } from '@/lib/types';
import type { QrCode, QrStyle } from '@/lib/types';
import { downloadPdf, downloadPng, downloadSvg, renderQrToCanvas } from '@/lib/qr';
import { randomSlug } from '@/lib/utils';
import { QrPreview } from '@/components/qr-preview';
import { Spinner } from '@/components/ui';
import { getPlan } from '@/lib/plans';

export function QrEditorPage({ mode }: { mode: 'create' | 'edit' }) {
  return mode === 'create' ? <CreateQr /> : <EditQr />;
}

const GRADIENT_PRESETS: [string, string][] = [
  ['#6C5CE7', '#22D3EE'],
  ['#F59E0B', '#EF4444'],
  ['#10B981', '#22D3EE'],
  ['#6C5CE7', '#EC4899'],
  ['#0EA5E9', '#6366F1'],
  ['#111827', '#4B5563'],
];

function CreateQr() {
  const { profile, user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [destination, setDestination] = useState('https://');
  const [style, setStyle] = useState<Partial<QrStyle>>(DEFAULT_STYLE);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    void (async () => {
      const { count } = await supabase.from('qr_codes').select('id', { count: 'exact', head: true });
      setCount(count ?? 0);
    })();
  }, [user]);

  const plan = getPlan(profile?.plan);
  const overLimit = count !== null && count >= plan.qrLimit;

  const url = useMemo(() => {
    const slug = 'preview0';
    return qrUrl(slug).replace('preview0', '········');
  }, []);

  async function handleLogo(file: File) {
    if (!user) return;
    if (file.size > 2 * 1024 * 1024) {
      toast('Logo must be smaller than 2 MB.', 'error');
      return;
    }
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'].includes(file.type)) {
      toast('Logo must be a PNG, JPG, WebP or SVG image.', 'error');
      return;
    }
    const path = `${user.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const { error } = await supabase.storage.from('qr-logos').upload(path, file, { upsert: true });
    if (error) {
      toast('Could not upload the logo.', 'error');
      return;
    }
    const { data } = supabase.storage.from('qr-logos').getPublicUrl(path);
    setLogoUrl(data.publicUrl);
    toast('Logo added.', 'success');
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return toast('Give your QR code a name.', 'error');
    if (!isValidHttpUrl(destination.trim())) {
      return toast('Enter a valid destination starting with http:// or https://.', 'error');
    }
    setSaving(true);
    let slug = randomSlug();
    for (let attempt = 0; attempt < 5; attempt++) {
      const { data, error } = await supabase
        .from('qr_codes')
        .insert({ title: title.trim(), destination_url: destination.trim(), style, logo_url: logoUrl, slug })
        .select('id')
        .maybeSingle();
      if (!error && data) {
        setSaving(false);
        toast('QR code created. The printed code never needs to change again.', 'success');
        navigate(`/dashboard/qr/${data.id}`);
        return;
      }
      if (error?.code === '23505') {
        slug = randomSlug();
        continue;
      }
      setSaving(false);
      toast(error?.message ?? 'Could not create the QR code.', 'error');
      return;
    }
    setSaving(false);
    toast('Could not generate a unique link. Please try again.', 'error');
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/dashboard/codes" className="btn-ghost mb-4 -ml-3">
        <ArrowLeft size={16} /> My QR codes
      </Link>
      <h1 className="font-display text-2xl font-extrabold text-ink-900 dark:text-white">Create a dynamic QR code</h1>
      <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
        The QR pattern is permanent. Change the destination any time — no reprinting, ever.
      </p>

      {overLimit && (
        <div className="mt-5 rounded-2xl border border-amber-300/60 bg-amber-50/70 px-4 py-3 text-sm text-amber-800 backdrop-blur-md dark:border-amber-500/25 dark:bg-amber-950/50 dark:text-amber-200">
          You've reached the <strong>{plan.name}</strong> plan limit of {plan.qrLimit} QR codes.{' '}
          <Link to="/pricing" className="font-semibold underline">Upgrade your plan</Link> to create more.
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
        <form onSubmit={handleSave} className="card space-y-5 p-5 sm:p-6" id="qr-form">
          <div>
            <label htmlFor="qr-title" className="label">Name</label>
            <input
              id="qr-title"
              className="input"
              placeholder="Restaurant menu — summer"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={80}
            />
          </div>
          <div>
            <label htmlFor="qr-dest" className="label">Destination URL</label>
            <input
              id="qr-dest"
              className="input"
              placeholder="https://example.com/menu"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              type="url"
              required
            />
            <p className="mt-1.5 text-xs text-ink-400">Only http:// and https:// links are allowed. You can change this any time.</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="qr-fg" className="label">QR colour</label>
              <div className="flex items-center gap-2">
                <input
                  id="qr-fg"
                  type="color"
                  className="h-10 w-12 cursor-pointer rounded-xl border border-white/80 bg-white/50 p-1 shadow-card dark:border-white/15 dark:bg-white/10"
                  value={fullStyle(style).fgColor}
                  onChange={(e) => setStyle((s) => ({ ...s, fgColor: e.target.value }))}
                />
                <input
                  className="input font-mono text-xs"
                  value={fullStyle(style).fgColor}
                  onChange={(e) => setStyle((s) => ({ ...s, fgColor: e.target.value }))}
                  aria-label="Foreground colour hex value"
                />
              </div>
            </div>
            <div>
              <label htmlFor="qr-bg" className="label">Background</label>
              <div className="flex items-center gap-2">
                <input
                  id="qr-bg"
                  type="color"
                  className="h-10 w-12 cursor-pointer rounded-xl border border-white/80 bg-white/50 p-1 shadow-card dark:border-white/15 dark:bg-white/10"
                  value={fullStyle(style).bgColor}
                  onChange={(e) => setStyle((s) => ({ ...s, bgColor: e.target.value }))}
                />
                <input
                  className="input font-mono text-xs"
                  value={fullStyle(style).bgColor}
                  onChange={(e) => setStyle((s) => ({ ...s, bgColor: e.target.value }))}
                  aria-label="Background colour hex value"
                />
              </div>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/70 bg-white/30 p-3.5 transition-colors hover:bg-white/50 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10">
            <input
              type="checkbox"
              className="h-4 w-4 accent-primary-600"
              checked={fullStyle(style).gradientEnabled}
              onChange={(e) => setStyle((s) => ({ ...s, gradientEnabled: e.target.checked }))}
            />
            <span className="text-sm font-medium text-ink-800 dark:text-ink-200">Use gradient</span>
            <span className="text-xs text-ink-400">Blends the QR colour into a second colour.</span>
          </label>

          {fullStyle(style).gradientEnabled && (
            <div>
              <label htmlFor="qr-grad" className="label">Gradient second colour</label>
              <div className="flex items-center gap-2">
                <input
                  id="qr-grad"
                  type="color"
                  className="h-10 w-12 cursor-pointer rounded-xl border border-white/80 bg-white/50 p-1 shadow-card dark:border-white/15 dark:bg-white/10"
                  value={fullStyle(style).gradientTo}
                  onChange={(e) => setStyle((s) => ({ ...s, gradientTo: e.target.value }))}
                />
                <div className="flex gap-1.5">
                  {GRADIENT_PRESETS.map(([a, b]) => (
                    <button
                      key={a + b}
                      type="button"
                      onClick={() => setStyle((s) => ({ ...s, gradientEnabled: true, fgColor: a, gradientTo: b }))}
                      className="h-7 w-7 rounded-full border border-white/90 shadow-card dark:border-white/20"
                      style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
                      aria-label={`Apply gradient ${a} to ${b}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          <div>
            <span className="label">Logo</span>
            {logoUrl ? (
              <div className="flex items-center gap-3">
                <img src={logoUrl} alt="QR logo" className="h-12 w-12 rounded-lg border border-white/85 object-contain shadow-card dark:border-white/15" />
                <button type="button" className="btn-secondary" onClick={() => setLogoUrl(null)}>
                  <X size={14} /> Remove
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-silver-400/70 bg-white/30 px-4 py-3 text-sm text-ink-500 transition-all duration-200 hover:border-accent-400 hover:text-accent-600 hover:bg-white/50 dark:border-white/15 dark:bg-white/5 dark:text-ink-300 dark:hover:bg-white/10">
                <Upload size={16} /> Upload a logo (PNG, JPG, WebP or SVG, max 2 MB)
                <input
                  type="file"
                  className="hidden"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleLogo(f);
                    e.target.value = '';
                  }}
                />
              </label>
            )}
            <p className="mt-1.5 text-xs text-ink-400">
              The logo is drawn in a cleared centre patch — error correction keeps the code scannable.
            </p>
          </div>

          <button type="submit" className="btn-primary w-full sm:w-auto" disabled={saving || overLimit}>
            {saving && <Spinner className="h-4 w-4" />} Create QR code
          </button>
        </form>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          <div className="glass glass-edge p-5 text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-400">Live preview</p>
            <div className="mt-4 flex justify-center rounded-2xl border border-white/85 bg-white/70 p-3 dark:border-white/15 dark:bg-white/90">
              <QrPreview value={url} style={style} logoUrl={logoUrl} size={192} />
            </div>
            <p className="mt-4 text-xs text-ink-400 dark:text-ink-300">
              Shown with a placeholder link. Your real code gets a permanent QRFlow redirect URL.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function EditQr() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [qr, setQr] = useState<QrCode | null>(null);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [destination, setDestination] = useState('');
  const [style, setStyle] = useState<Partial<QrStyle>>({});
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const lastCanvas = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    void (async () => {
      const { data, error } = await supabase.from('qr_codes').select('*').eq('id', id!).maybeSingle();
      if (error || !data) {
        toast('QR code not found.', 'error');
        navigate('/dashboard/codes');
        return;
      }
      const code = data as QrCode;
      setQr(code);
      setTitle(code.title);
      setDestination(code.destination_url);
      setStyle(code.style ?? {});
      setLogoUrl(code.logo_url);
      setLoading(false);
    })();
  }, [id, navigate, toast]);

  const url = qr ? qrUrl(qr.slug) : '';

  async function handleLogo(file: File) {
    const { data: session } = await supabase.auth.getSession();
    const userId = session.session?.user.id;
    if (!userId) return;
    if (file.size > 2 * 1024 * 1024) return toast('Logo must be smaller than 2 MB.', 'error');
    const path = `${userId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const { error } = await supabase.storage.from('qr-logos').upload(path, file, { upsert: true });
    if (error) return toast('Could not upload the logo.', 'error');
    const { data } = supabase.storage.from('qr-logos').getPublicUrl(path);
    setLogoUrl(data.publicUrl);
    toast('Logo updated.', 'success');
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return toast('Give your QR code a name.', 'error');
    if (!isValidHttpUrl(destination.trim())) {
      return toast('Enter a valid destination starting with http:// or https://.', 'error');
    }
    setSaving(true);
    const { error } = await supabase
      .from('qr_codes')
      .update({ title: title.trim(), destination_url: destination.trim(), style, logo_url: logoUrl, updated_at: new Date().toISOString() })
      .eq('id', id!);
    setSaving(false);
    if (error) return toast('Could not save changes.', 'error');
    toast('Saved. Every printed copy now points to the new destination.', 'success');
  }

  async function handleDownload(kind: 'png' | 'svg' | 'pdf') {
    try {
      const name = `qrflow-${qr?.slug}`;
      const opts = { style, logoUrl };
      if (kind === 'svg') await downloadSvg(url, opts, name);
      else {
        const canvas = lastCanvas.current ?? (await renderQrToCanvas(url, { ...opts, width: 1024 }));
        if (kind === 'png') downloadPng(canvas, name);
        else await downloadPdf(canvas, name, title, url);
      }
      toast(`Downloaded ${kind.toUpperCase()}`, 'success');
    } catch {
      toast(`Could not download the ${kind.toUpperCase()} file.`, 'error');
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="h-7 w-7 text-primary-600" />
      </div>
    );
  }

  const fs = fullStyle(style);

  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/dashboard/codes" className="btn-ghost mb-4 -ml-3">
        <ArrowLeft size={16} /> My QR codes
      </Link>
      <h1 className="font-display text-2xl font-extrabold text-ink-900 dark:text-white">Edit QR code</h1>
      <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
        Permanent link: <span className="font-mono text-ink-700 dark:text-ink-300">{url}</span>
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
        <form onSubmit={handleSave} className="card space-y-5 p-5 sm:p-6">
          <div>
            <label htmlFor="qr-title" className="label">Name</label>
            <input id="qr-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} />
          </div>
          <div>
            <label htmlFor="qr-dest" className="label">Destination URL</label>
            <input id="qr-dest" className="input" value={destination} onChange={(e) => setDestination(e.target.value)} type="url" required />
            <p className="mt-1.5 text-xs text-ink-400">Changing this instantly re-points every printed copy. Scanners are never asked to reinstall anything.</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="qr-fg" className="label">QR colour</label>
              <div className="flex items-center gap-2">
                <input id="qr-fg" type="color" className="h-10 w-12 cursor-pointer rounded-xl border border-white/80 bg-white/50 p-1 shadow-card dark:border-white/15 dark:bg-white/10" value={fs.fgColor} onChange={(e) => setStyle((s) => ({ ...s, fgColor: e.target.value }))} />
                <input className="input font-mono text-xs" value={fs.fgColor} onChange={(e) => setStyle((s) => ({ ...s, fgColor: e.target.value }))} aria-label="Foreground colour hex value" />
              </div>
            </div>
            <div>
              <label htmlFor="qr-bg" className="label">Background</label>
              <div className="flex items-center gap-2">
                <input id="qr-bg" type="color" className="h-10 w-12 cursor-pointer rounded-xl border border-white/80 bg-white/50 p-1 shadow-card dark:border-white/15 dark:bg-white/10" value={fs.bgColor} onChange={(e) => setStyle((s) => ({ ...s, bgColor: e.target.value }))} />
                <input className="input font-mono text-xs" value={fs.bgColor} onChange={(e) => setStyle((s) => ({ ...s, bgColor: e.target.value }))} aria-label="Background colour hex value" />
              </div>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/70 bg-white/30 p-3.5 transition-colors hover:bg-white/50 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10">
            <input type="checkbox" className="h-4 w-4 accent-primary-600" checked={fs.gradientEnabled} onChange={(e) => setStyle((s) => ({ ...s, gradientEnabled: e.target.checked }))} />
            <span className="text-sm font-medium text-ink-800 dark:text-ink-200">Use gradient</span>
          </label>

          {fs.gradientEnabled && (
            <div>
              <label htmlFor="qr-grad" className="label">Gradient second colour</label>
              <input id="qr-grad" type="color" className="h-10 w-12 cursor-pointer rounded-xl border border-white/80 bg-white/50 p-1 shadow-card dark:border-white/15 dark:bg-white/10" value={fs.gradientTo} onChange={(e) => setStyle((s) => ({ ...s, gradientTo: e.target.value }))} />
            </div>
          )}

          <div>
            <span className="label">Logo</span>
            {logoUrl ? (
              <div className="flex items-center gap-3">
                <img src={logoUrl} alt="QR logo" className="h-12 w-12 rounded-lg border border-white/85 object-contain shadow-card dark:border-white/15" />
                <button type="button" className="btn-secondary" onClick={() => setLogoUrl(null)}>
                  <X size={14} /> Remove
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-silver-400/70 bg-white/30 px-4 py-3 text-sm text-ink-500 transition-all duration-200 hover:border-accent-400 hover:text-accent-600 hover:bg-white/50 dark:border-white/15 dark:bg-white/5 dark:text-ink-300 dark:hover:bg-white/10">
                <Upload size={16} /> Upload a logo
                <input
                  type="file"
                  className="hidden"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleLogo(f);
                    e.target.value = '';
                  }}
                />
              </label>
            )}
          </div>

          <button type="submit" className="btn-primary" disabled={saving}>
            {saving && <Spinner className="h-4 w-4" />} Save changes
          </button>
        </form>

        <aside className="space-y-4 lg:sticky lg:top-8 lg:self-start">
          <div className="glass glass-edge p-5 text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-400">Live preview</p>
            <div className="mt-4 flex justify-center rounded-2xl border border-white/85 bg-white/70 p-3 dark:border-white/15 dark:bg-white/90">
              <QrPreview value={url} style={style} logoUrl={logoUrl} size={192} onCanvas={(c) => (lastCanvas.current = c)} />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <button onClick={() => void handleDownload('png')} className="btn-secondary px-2 py-2 text-xs" title="Download PNG">
                <ImageIcon size={14} /> PNG
              </button>
              <button onClick={() => void handleDownload('svg')} className="btn-secondary px-2 py-2 text-xs" title="Download SVG">
                <Download size={14} /> SVG
              </button>
              <button onClick={() => void handleDownload('pdf')} className="btn-secondary px-2 py-2 text-xs" title="Download PDF">
                <FileText size={14} /> PDF
              </button>
            </div>
          </div>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
                toast('Redirect link copied.', 'success');
              } catch {
                toast('Could not copy the link.', 'error');
              }
            }}
            className="btn-secondary w-full"
          >
            <Copy size={15} /> Copy redirect link
          </button>
          <p className="px-1 text-xs text-ink-400">
            Print this code once. Update the destination above whenever your content changes — the printed pattern never changes.
          </p>
        </aside>
      </div>
    </div>
  );
}

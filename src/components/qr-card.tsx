import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Download, FileText, Image, Pencil, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { qrUrl, type QrCode } from '@/lib/types';
import { downloadPdf, downloadPng, downloadSvg, renderQrToCanvas } from '@/lib/qr';
import { QrPreview } from './qr-preview';
import { useToast } from '@/lib/toast';
import { formatDate } from '@/lib/utils';

export function QrCard({ qr, onChanged }: { qr: QrCode; onChanged: () => void }) {
  const { toast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const url = qrUrl(qr.slug);

  async function handleDownload(kind: 'png' | 'svg' | 'pdf') {
    setMenuOpen(false);
    try {
      const name = `qrflow-${qr.slug}`;
      const opts = { style: qr.style, logoUrl: qr.logo_url };
      if (kind === 'svg') {
        await downloadSvg(url, opts, name);
      } else {
        const canvas = await renderQrToCanvas(url, { ...opts, width: 1024 });
        if (kind === 'png') downloadPng(canvas, name);
        else await downloadPdf(canvas, name, qr.title, url);
      }
      toast(`Downloaded ${kind.toUpperCase()}`, 'success');
    } catch {
      toast(`Could not download the ${kind.toUpperCase()} file.`, 'error');
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      toast('Redirect link copied to clipboard.', 'success');
    } catch {
      toast('Could not copy the link.', 'error');
    }
  }

  async function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      window.setTimeout(() => setConfirmDelete(false), 4000);
      return;
    }
    const { error } = await supabase.from('qr_codes').delete().eq('id', qr.id);
    if (error) {
      toast('Could not delete this QR code.', 'error');
    } else {
      toast('QR code deleted.', 'success');
      onChanged();
    }
  }

  return (
    <div className="glass glass-edge card-hover flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
      <Link to={`/dashboard/qr/${qr.id}`} className="shrink-0 self-center" aria-label={`Edit ${qr.title}`}>
        <div className="rounded-xl border border-white/85 bg-white/80 p-1.5 shadow-card dark:border-white/15 dark:bg-white/90">
          <QrPreview value={url} style={qr.style} logoUrl={qr.logo_url} size={96} />
        </div>
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-display font-bold text-ink-900 dark:text-white">{qr.title}</h3>
          <span className="badge border border-accent-400/40 bg-accent-400/15 text-accent-600 dark:text-accent-300">
            {qr.scan_count.toLocaleString()} scans
          </span>
        </div>
        <p className="mt-0.5 truncate text-sm text-ink-500 dark:text-ink-300">{qr.destination_url}</p>
        <p className="mt-1 font-mono text-xs text-ink-400">/r/{qr.slug} · created {formatDate(qr.created_at)}</p>
      </div>

      <div className="flex items-center gap-1 self-center">
        <button onClick={handleCopy} className="btn-ghost p-2" title="Copy redirect link" aria-label="Copy redirect link">
          <Copy size={16} />
        </button>
        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="btn-ghost p-2"
            title="Download"
            aria-label="Download QR code"
            aria-expanded={menuOpen}
          >
            <Download size={16} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="glass glass-strong absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-2xl py-1.5 shadow-glass-hover">
                <button onClick={() => void handleDownload('png')} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-ink-700 transition-colors hover:bg-white/70 dark:text-ink-200 dark:hover:bg-white/10">
                  <Image size={15} /> PNG image
                </button>
                <button onClick={() => void handleDownload('svg')} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-ink-700 transition-colors hover:bg-white/70 dark:text-ink-200 dark:hover:bg-white/10">
                  <Download size={15} /> SVG vector
                </button>
                <button onClick={() => void handleDownload('pdf')} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-ink-700 transition-colors hover:bg-white/70 dark:text-ink-200 dark:hover:bg-white/10">
                  <FileText size={15} /> PDF poster
                </button>
              </div>
            </>
          )}
        </div>
        <Link to={`/dashboard/qr/${qr.id}`} className="btn-ghost p-2" title="Edit" aria-label="Edit QR code">
          <Pencil size={16} />
        </Link>
        <button
          onClick={() => void handleDelete()}
          className={`btn-ghost p-2 ${confirmDelete ? 'text-red-500' : ''}`}
          title={confirmDelete ? 'Click again to confirm' : 'Delete'}
          aria-label="Delete QR code"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}

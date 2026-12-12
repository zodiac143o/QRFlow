import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { QrCode, RedirectEvent } from '@/lib/types';

export interface DayBucket {
  day: string;
  scans: number;
}

export interface AnalyticsResult {
  total_scans: number;
  unique_visitors: number;
  by_day: DayBucket[];
  by_device: { device: string; scans: number }[];
  by_hour: { hour: number; scans: number }[];
  top_qrs: { title: string; slug: string; scans: number }[];
}

export function useMyQrCodes() {
  const [codes, setCodes] = useState<QrCode[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const { data, error } = await supabase
      .from('qr_codes')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) setCodes(data as QrCode[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { codes, loading, refresh };
}

export function useAnalytics(days: number) {
  const [data, setData] = useState<AnalyticsResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void (async () => {
      const { data: result, error } = await supabase.rpc('qrflow_analytics', { days });
      if (!cancelled && !error && result) setData(result as unknown as AnalyticsResult);
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [days]);

  return { data, loading };
}

export function useQrEvents(qrId: string | undefined, days: number) {
  const [events, setEvents] = useState<RedirectEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!qrId) {
      setEvents([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void (async () => {
      const cutoff = new Date(Date.now() - days * 86_400_000).toISOString();
      const { data, error } = await supabase
        .from('redirect_events')
        .select('*')
        .eq('qr_id', qrId)
        .gte('created_at', cutoff)
        .order('created_at', { ascending: false })
        .limit(1000);
      if (!cancelled && !error && data) setEvents(data as RedirectEvent[]);
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [qrId, days]);

  return { events, loading };
}

export function bucketByDay(events: RedirectEvent[], days: number): DayBucket[] {
  const counts = new Map<string, number>();
  for (const e of events) {
    const key = e.created_at.slice(0, 10);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const out: DayBucket[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    out.push({ day: key, scans: counts.get(key) ?? 0 });
  }
  return out;
}

export function exportCsv(rows: Record<string, string | number>[], filename: string): void {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escape = (v: string | number) => `"${String(v).split('"').join('""')}"`;
  const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

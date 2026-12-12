import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

function page(title: string, message: string, status: number): Response {
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>body{font-family:ui-sans-serif,system-ui,sans-serif;background:#09090B;color:#FAFAFA;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0}main{text-align:center;padding:2rem}h1{font-size:1.5rem;margin-bottom:.5rem}p{color:#A1A1AA}a{color:#22D3EE}</style></head><body><main><h1>${title}</h1><p>${message}</p><p><a href="/">QRFlow</a></p></main></body></html>`;
  return new Response(html, {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'text/html; charset=utf-8' },
  });
}

async function computeVisitorHash(req: Request): Promise<string> {
  const ip = req.headers.get('x-forwarded-for') ?? '';
  const ua = req.headers.get('user-agent') ?? '';
  const day = new Date().toISOString().slice(0, 10);
  const data = new TextEncoder().encode(`${ip}|${ua}|${day}|qrflow-daily-salt-v1`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function detectDevice(ua: string): string {
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) return 'tablet';
  if (/Mobi|Android|iPhone|iPod|Windows Phone/i.test(ua)) return 'mobile';
  return 'desktop';
}

function safeDestination(raw: string): string | null {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.toString();
  } catch {
    return null;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const parts = new URL(req.url).pathname.split('/').filter(Boolean);
    // Depending on the gateway, the path arrives as either
    // ['redirect', '<slug>'] or ['functions', 'v1', 'redirect', '<slug>'].
    const slug = parts[parts.length - 1];
    if (!slug || slug === 'redirect' || parts.length > 4) {
      return page('QRFlow', 'This QR link is invalid.', 400);
    }

    const { data: qr, error } = await supabase
      .from('qr_codes')
      .select('id, user_id, title, destination_url, scan_count')
      .eq('slug', slug)
      .maybeSingle();

    if (error) {
      return page('Something went wrong', 'Could not resolve this QR code. Please try again.', 500);
    }
    if (!qr) {
      return page('QR code not found', 'This QR code does not exist or has been deleted.', 404);
    }

    const destination = safeDestination(qr.destination_url);
    if (!destination) {
      return page('Link unavailable', 'This QR code points to an unsafe or broken destination. The owner has been advised to update it.', 422);
    }

    // Record a privacy-friendly scan event (no raw IP or user agent is ever stored —
    // only a daily-rotating salted hash used for unique-visitor estimation).
    // A simple per-QR guard keeps abusive traffic from flooding analytics.
    EdgeRuntime.waitUntil(
      (async () => {
        try {
          const visitorHash = await computeVisitorHash(req);
          const minuteAgo = new Date(Date.now() - 60_000).toISOString();
          const { count } = await supabase
            .from('redirect_events')
            .select('id', { count: 'exact', head: true })
            .eq('qr_id', qr.id)
            .gte('created_at', minuteAgo);
          if ((count ?? 0) > 120) return;

          const deviceType = detectDevice(req.headers.get('user-agent') ?? '');
          await supabase.from('redirect_events').insert({
            qr_id: qr.id,
            user_id: qr.user_id,
            device_type: deviceType,
            visitor_hash: visitorHash,
          });
          await supabase.rpc('increment_scan_count', { qr_id: qr.id });
        } catch {
          // Analytics must never block the redirect.
        }
      })(),
    );

    return new Response(null, {
      status: 302,
      headers: { ...corsHeaders, Location: destination, 'Cache-Control': 'no-store' },
    });
  } catch {
    return page('Something went wrong', 'Could not resolve this QR code. Please try again.', 500);
  }
});

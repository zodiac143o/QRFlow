/*
# Visitor hash + aggregated analytics function

1. Modified Tables
- `redirect_events`: add `visitor_hash text` — a SHA-256 hash of (IP + user agent + calendar day +
  fixed salt), computed in the redirect function and stored instead of any raw IP or user agent.
  Rotating daily means it can never be used to track a person across days; it only powers the
  "estimated unique visitors" metric.

2. New Functions
- `qrflow_analytics(days integer)` — SECURITY DEFINER aggregate for the signed-in owner:
  returns JSON with total_scans, unique_visitors (distinct daily visitor hashes),
  by_day (filled with zero-scan days), by_device, by_hour, and top_qrs.
  Scoped strictly to auth.uid() inside the function.

3. Security
- RLS state unchanged. EXECUTE on qrflow_analytics revoked from PUBLIC/anon, granted to
  authenticated (owner scoping is enforced inside the function body).
*/

ALTER TABLE redirect_events ADD COLUMN IF NOT EXISTS visitor_hash text;
CREATE INDEX IF NOT EXISTS idx_redirect_events_visitor ON redirect_events(qr_id, visitor_hash);

CREATE OR REPLACE FUNCTION public.qrflow_analytics(days integer)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
DECLARE
  owner uuid := auth.uid();
  cutoff timestamptz := now() - make_interval(days => GREATEST(days, 1));
  result json;
BEGIN
  IF owner IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT json_build_object(
    'total_scans', (SELECT count(*)::int FROM redirect_events WHERE user_id = owner AND created_at >= cutoff),
    'unique_visitors', (
      SELECT count(DISTINCT visitor_hash)::int
      FROM redirect_events
      WHERE user_id = owner AND created_at >= cutoff AND visitor_hash IS NOT NULL
    ),
    'by_day', COALESCE((
      SELECT json_agg(json_build_object('day', to_char(d::date, 'YYYY-MM-DD'), 'scans', coalesce(e.cnt, 0)) ORDER BY d)
      FROM generate_series(current_date - (GREATEST(days, 1) - 1), current_date, interval '1 day') AS d
      LEFT JOIN (
        SELECT created_at::date AS day, count(*) AS cnt
        FROM redirect_events
        WHERE user_id = owner AND created_at >= cutoff
        GROUP BY 1
      ) e ON e.day = d::date
    ), '[]'::json),
    'by_device', COALESCE((
      SELECT json_agg(json_build_object('device', coalesce(device_type, 'unknown'), 'scans', cnt) ORDER BY cnt DESC)
      FROM (
        SELECT device_type, count(*) AS cnt
        FROM redirect_events
        WHERE user_id = owner AND created_at >= cutoff
        GROUP BY 1
      ) dev
    ), '[]'::json),
    'by_hour', COALESCE((
      SELECT json_agg(json_build_object('hour', h, 'scans', cnt) ORDER BY h)
      FROM (
        SELECT extract(hour FROM created_at)::int AS h, count(*) AS cnt
        FROM redirect_events
        WHERE user_id = owner AND created_at >= cutoff
        GROUP BY 1
      ) hrs
    ), '[]'::json),
    'top_qrs', COALESCE((
      SELECT json_agg(json_build_object('title', q.title, 'slug', q.slug, 'scans', cnt) ORDER BY cnt DESC)
      FROM (
        SELECT qr_id, count(*) AS cnt
        FROM redirect_events
        WHERE user_id = owner AND created_at >= cutoff
        GROUP BY 1
        ORDER BY cnt DESC
        LIMIT 5
      ) top
      JOIN qr_codes q ON q.id = top.qr_id
    ), '[]'::json)
  ) INTO result;

  RETURN result;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.qrflow_analytics(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.qrflow_analytics(integer) TO authenticated;

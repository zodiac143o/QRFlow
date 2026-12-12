/*
# Add scan counter helper function

1. New Functions
- `increment_scan_count(qr_id uuid)` — atomically adds 1 to a QR code's scan_count.
  SECURITY DEFINER so the redirect edge function (service role) can call it safely.

2. Security
- EXECUTE revoked from PUBLIC and anon; granted to service_role only.
  The redirect function runs with the service role, so end users can never call this.
*/

CREATE OR REPLACE FUNCTION public.increment_scan_count(qr_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.qr_codes
  SET scan_count = scan_count + 1
  WHERE id = qr_id;
$$;

REVOKE EXECUTE ON FUNCTION public.increment_scan_count(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.increment_scan_count(uuid) TO service_role;

/*
# QRFlow Phase 1 schema: profiles, QR codes, redirect analytics

1. New Tables
- `profiles` — one row per user, created automatically by trigger on signup.
  - `id` (uuid, PK, references auth.users) — same as user id
  - `email` (text)
  - `full_name` (text)
  - `avatar_url` (text)
  - `plan` (text, default 'free') — free | starter | pro | business
  - `subscribed_until` (timestamtz, nullable) — trial/subscription expiry
  - `created_at`, `updated_at` (timestamptz)

- `qr_codes` — dynamic QR codes owned by a user.
  - `id` (uuid, PK)
  - `user_id` (uuid, NOT NULL, DEFAULT auth.uid()) — owner
  - `slug` (text, unique, not null) — permanent short code in the QR URL (e.g. abc123)
  - `title` (text, not null) — internal name shown in dashboard
  - `destination_url` (text, not null) — where the QR sends scanners (validated http/https)
  - `logo_url` (text, nullable) — brand logo uploaded to Supabase Storage
  - `style` (jsonb, default '{}') — colors, dot style, corner style, gradient, frame
  - `scan_count` (integer, default 0) — lifetime total scans
  - `created_at`, `updated_at` (timestamptz)

- `redirect_events` — one row per scan of a QR (privacy-friendly: no IP, no fingerprint).
  - `id` (bigserial, PK)
  - `qr_id` (uuid, FK to qr_codes) — scanned code
  - `user_id` (uuid, FK to auth.users) — QR owner (denormalized for analytics)
  - `device_type` (text, nullable) — mobile | desktop | tablet
  - `country` (text, nullable) — country name resolved server-side
  - `created_at` (timestamptz)

2. Security
- RLS enabled on all three tables.
- `profiles`: owner-scoped SELECT/UPDATE for authenticated; INSERT only by the
  `on_auth_user_created` trigger (service role).
- `qr_codes`: full owner-scoped CRUD for authenticated (`auth.uid() = user_id`).
- `redirect_events`: owner-scoped SELECT only; INSERT only by the redirect
  edge function (service role, bypasses RLS).
- Grants: `authenticated` gets SELECT/INSERT/UPDATE/DELETE on qr_codes, SELECT/UPDATE
  on profiles, SELECT on redirect_events; `anon` gets nothing (public traffic never
  touches the Data API — the redirect edge function uses the service role).
- `service_role` gets explicit grants on all three tables and the redirect_events id
  sequence (service_role bypasses RLS but not grants).

3. Notes
- Slug generation is done client-side with collision retry (unique constraint guards).
- Destinations are validated http/https at application level; the redirect function
  additionally rejects any non http(s) destination before redirecting.
- Analytics records device type and country only — no IPs, no user agents stored.
*/

-- ============ profiles ============

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  avatar_url text,
  plan text NOT NULL DEFAULT 'free',
  subscribed_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, UPDATE ON profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON profiles TO service_role;

DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Auto-create a profile row whenever a user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;

-- ============ qr_codes ============

CREATE TABLE IF NOT EXISTS qr_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  destination_url text NOT NULL,
  logo_url text,
  style jsonb NOT NULL DEFAULT '{}',
  scan_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_qr_codes_user_id ON qr_codes(user_id);
CREATE INDEX IF NOT EXISTS idx_qr_codes_slug ON qr_codes(slug);

ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON qr_codes TO authenticated;
GRANT SELECT, INSERT, UPDATE ON qr_codes TO service_role;

DROP POLICY IF EXISTS "Users can view own QR codes" ON qr_codes;
CREATE POLICY "Users can view own QR codes"
ON qr_codes FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own QR codes" ON qr_codes;
CREATE POLICY "Users can create own QR codes"
ON qr_codes FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own QR codes" ON qr_codes;
CREATE POLICY "Users can update own QR codes"
ON qr_codes FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own QR codes" ON qr_codes;
CREATE POLICY "Users can delete own QR codes"
ON qr_codes FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- ============ redirect_events ============

CREATE TABLE IF NOT EXISTS redirect_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  qr_id uuid NOT NULL REFERENCES qr_codes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  device_type text,
  country text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_redirect_events_qr_created ON redirect_events(qr_id, created_at);
CREATE INDEX IF NOT EXISTS idx_redirect_events_user_created ON redirect_events(user_id, created_at);

ALTER TABLE redirect_events ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON redirect_events TO service_role;

DROP POLICY IF EXISTS "Users can view analytics for own QR codes" ON redirect_events;
CREATE POLICY "Users can view analytics for own QR codes"
ON redirect_events
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- ============ plan quota helper (SECURITY DEFINER, callable by frontend) ============

CREATE OR REPLACE FUNCTION public.count_user_qr_codes()
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT count(*)::integer FROM public.qr_codes WHERE user_id = auth.uid();
$$;

REVOKE EXECUTE ON FUNCTION public.count_user_qr_codes() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.count_user_qr_codes() TO authenticated;

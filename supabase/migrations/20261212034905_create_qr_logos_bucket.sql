/*
# Create qr-logos storage bucket

1. Storage
- Creates a public bucket `qr-logos` used for QR brand logos.
- Public read: anyone can view a logo image (needed to render it inside QR images).
- Write scoped: authenticated users can only upload/update/delete objects inside a
  folder named with their own user id (`qr-logos/<user-id>/...`), enforced by RLS
  policies on storage.objects using storage.foldername(name).

2. Security
- Four separate policies (SELECT / INSERT / UPDATE / DELETE) on storage.objects,
  limited to bucket_id = 'qr-logos'.
- anon role gets read-only access via the SELECT policy.
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('qr-logos', 'qr-logos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view qr logos" ON storage.objects;
CREATE POLICY "Public can view qr logos"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'qr-logos');

DROP POLICY IF EXISTS "Users can upload own logos" ON storage.objects;
CREATE POLICY "Users can upload own logos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'qr-logos' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Users can update own logos" ON storage.objects;
CREATE POLICY "Users can update own logos"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'qr-logos' AND (storage.foldername(name))[1] = auth.uid()::text)
WITH CHECK (bucket_id = 'qr-logos' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Users can delete own logos" ON storage.objects;
CREATE POLICY "Users can delete own logos"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'qr-logos' AND (storage.foldername(name))[1] = auth.uid()::text);

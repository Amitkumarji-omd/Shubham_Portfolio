-- 003_storage_bucket.sql
-- Configures public-read, owner-write Supabase Storage bucket for portfolio media

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-media',
  'portfolio-media',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public visitors can read portfolio media
DROP POLICY IF EXISTS "Public can view portfolio media" ON storage.objects;
CREATE POLICY "Public can view portfolio media"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'portfolio-media');

-- Only authenticated owner can upload, update, or delete media
DROP POLICY IF EXISTS "Owner can upload portfolio media" ON storage.objects;
CREATE POLICY "Owner can upload portfolio media"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'portfolio-media' AND public.is_owner());

DROP POLICY IF EXISTS "Owner can update portfolio media" ON storage.objects;
CREATE POLICY "Owner can update portfolio media"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'portfolio-media' AND public.is_owner())
  WITH CHECK (bucket_id = 'portfolio-media' AND public.is_owner());

DROP POLICY IF EXISTS "Owner can delete portfolio media" ON storage.objects;
CREATE POLICY "Owner can delete portfolio media"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'portfolio-media' AND public.is_owner());

-- 005_security_hardening.sql
-- Defense-in-depth privilege revocations, FORCE ROW LEVEL SECURITY, and storage path validation

-- 1. Force RLS on all portfolio tables
ALTER TABLE public.owner_profile FORCE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings FORCE ROW LEVEL SECURITY;
ALTER TABLE public.achievements FORCE ROW LEVEL SECURITY;
ALTER TABLE public.videos FORCE ROW LEVEL SECURITY;
ALTER TABLE public.events FORCE ROW LEVEL SECURITY;
ALTER TABLE public.social_links FORCE ROW LEVEL SECURITY;
ALTER TABLE public.booking_inquiries FORCE ROW LEVEL SECURITY;

-- 2. Never allow public/authenticated API callers to mutate owner_profile directly
REVOKE INSERT, UPDATE, DELETE ON public.owner_profile FROM anon, authenticated;

-- 3. Explicitly revoke write privileges from anon on all read-only portfolio tables
REVOKE INSERT, UPDATE, DELETE ON public.site_settings FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.achievements FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.videos FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.events FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.social_links FROM anon;

-- 4. Public visitors may only INSERT new booking inquiries (never SELECT, UPDATE, DELETE)
REVOKE SELECT, UPDATE, DELETE ON public.booking_inquiries FROM anon;

-- 5. Tighten booking_inquiries insert policy to prevent forged timestamps or non-'new' status
DROP POLICY IF EXISTS "Public can submit booking inquiry" ON public.booking_inquiries;
CREATE POLICY "Public can submit booking inquiry"
  ON public.booking_inquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'new'
    AND created_at >= (now() - interval '2 minutes')
    AND created_at <= (now() + interval '2 minutes')
  );

-- 6. Tighten Storage upload/update policies to approved folders and block path traversal
DROP POLICY IF EXISTS "Owner can upload portfolio media" ON storage.objects;
CREATE POLICY "Owner can upload portfolio media"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'portfolio-media'
    AND public.is_owner()
    AND name ~ '^(profile|hero|achievements|thumbnails)/[a-zA-Z0-9._-]+$'
  );

DROP POLICY IF EXISTS "Owner can update portfolio media" ON storage.objects;
CREATE POLICY "Owner can update portfolio media"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'portfolio-media' AND public.is_owner())
  WITH CHECK (
    bucket_id = 'portfolio-media'
    AND public.is_owner()
    AND name ~ '^(profile|hero|achievements|thumbnails)/[a-zA-Z0-9._-]+$'
  );

-- 002_rls_policies.sql
-- Strict Row Level Security policies for public read-only vs owner-only CMS management

-- Authoritative owner check (never trusts JWT user_metadata)
CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.owner_profile
    WHERE id = auth.uid()
      AND role = 'owner'
  );
$$;

REVOKE ALL ON FUNCTION public.is_owner() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_owner() TO anon, authenticated;

-- Enable RLS across all tables
ALTER TABLE public.owner_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_inquiries ENABLE ROW LEVEL SECURITY;

-- OWNER PROFILE: Only owner can read their own profile; no public insert/update/delete
DROP POLICY IF EXISTS "Owner can view own profile" ON public.owner_profile;
CREATE POLICY "Owner can view own profile"
  ON public.owner_profile
  FOR SELECT
  TO authenticated
  USING (id = auth.uid() AND public.is_owner());

-- SITE SETTINGS
DROP POLICY IF EXISTS "Public can read published site settings" ON public.site_settings;
CREATE POLICY "Public can read published site settings"
  ON public.site_settings
  FOR SELECT
  TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "Owner has full access to site settings" ON public.site_settings;
CREATE POLICY "Owner has full access to site settings"
  ON public.site_settings
  FOR ALL
  TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- ACHIEVEMENTS
DROP POLICY IF EXISTS "Public can read published achievements" ON public.achievements;
CREATE POLICY "Public can read published achievements"
  ON public.achievements
  FOR SELECT
  TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "Owner has full access to achievements" ON public.achievements;
CREATE POLICY "Owner has full access to achievements"
  ON public.achievements
  FOR ALL
  TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- VIDEOS
DROP POLICY IF EXISTS "Public can read published videos" ON public.videos;
CREATE POLICY "Public can read published videos"
  ON public.videos
  FOR SELECT
  TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "Owner has full access to videos" ON public.videos;
CREATE POLICY "Owner has full access to videos"
  ON public.videos
  FOR ALL
  TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- EVENTS (automatically hides past events from public visitors)
DROP POLICY IF EXISTS "Public can read upcoming published events" ON public.events;
CREATE POLICY "Public can read upcoming published events"
  ON public.events
  FOR SELECT
  TO anon, authenticated
  USING (published = true AND event_date >= CURRENT_DATE);

DROP POLICY IF EXISTS "Owner has full access to events" ON public.events;
CREATE POLICY "Owner has full access to events"
  ON public.events
  FOR ALL
  TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- SOCIAL LINKS (only enabled platforms with non-empty URLs are visible publicly)
DROP POLICY IF EXISTS "Public can read enabled social links" ON public.social_links;
CREATE POLICY "Public can read enabled social links"
  ON public.social_links
  FOR SELECT
  TO anon, authenticated
  USING (enabled = true AND url IS NOT NULL AND length(trim(url)) > 0);

DROP POLICY IF EXISTS "Owner has full access to social links" ON public.social_links;
CREATE POLICY "Owner has full access to social links"
  ON public.social_links
  FOR ALL
  TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- BOOKING INQUIRIES (public can submit new inquiry only; only owner can read/update/delete)
DROP POLICY IF EXISTS "Public can submit booking inquiry" ON public.booking_inquiries;
CREATE POLICY "Public can submit booking inquiry"
  ON public.booking_inquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'new');

DROP POLICY IF EXISTS "Owner can view booking inquiries" ON public.booking_inquiries;
CREATE POLICY "Owner can view booking inquiries"
  ON public.booking_inquiries
  FOR SELECT
  TO authenticated
  USING (public.is_owner());

DROP POLICY IF EXISTS "Owner can update booking inquiries" ON public.booking_inquiries;
CREATE POLICY "Owner can update booking inquiries"
  ON public.booking_inquiries
  FOR UPDATE
  TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

DROP POLICY IF EXISTS "Owner can delete booking inquiries" ON public.booking_inquiries;
CREATE POLICY "Owner can delete booking inquiries"
  ON public.booking_inquiries
  FOR DELETE
  TO authenticated
  USING (public.is_owner());

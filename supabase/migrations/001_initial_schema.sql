-- 001_initial_schema.sql
-- Initial PostgreSQL schema for Shubham Pratap Verma Portfolio

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Trigger function to automatically maintain updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 1. Owner Profile (authoritative admin role mapping; never writable via public APIs)
CREATE TABLE IF NOT EXISTS public.owner_profile (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  role text NOT NULL DEFAULT 'owner' CHECK (role = 'owner'),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Site Settings (singleton configuration row)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_title text NOT NULL CHECK (char_length(trim(site_title)) >= 2),
  hero_heading text NOT NULL CHECK (char_length(trim(hero_heading)) >= 3),
  hero_subtitle text NOT NULL CHECK (char_length(trim(hero_subtitle)) >= 3),
  hero_cta_primary_text text NOT NULL DEFAULT 'Watch My Comedy',
  hero_cta_primary_link text NOT NULL DEFAULT '#comedy',
  hero_cta_secondary_text text NOT NULL DEFAULT 'Book Me for a Show',
  hero_cta_secondary_link text NOT NULL DEFAULT '#contact',
  hero_image text,
  about_intro text NOT NULL,
  about_text text NOT NULL CHECK (char_length(trim(about_text)) >= 10),
  comedy_style text NOT NULL,
  profile_image text,
  booking_heading text NOT NULL,
  booking_message text NOT NULL,
  booking_email text NOT NULL CHECK (booking_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  booking_phone text NOT NULL CHECK (char_length(trim(booking_phone)) >= 7),
  footer_text text NOT NULL,
  seo_title text NOT NULL,
  seo_description text NOT NULL,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Achievements / Stage Experience Milestones
CREATE TABLE IF NOT EXISTS public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(trim(title)) >= 2),
  description text NOT NULL CHECK (char_length(trim(description)) >= 5),
  venue text,
  achievement_date text,
  image_url text,
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_achievements_published_order
  ON public.achievements (published, display_order);

DROP TRIGGER IF EXISTS trg_achievements_updated_at ON public.achievements;
CREATE TRIGGER trg_achievements_updated_at
  BEFORE UPDATE ON public.achievements
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. Comedy Videos
CREATE TABLE IF NOT EXISTS public.videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(trim(title)) >= 2),
  description text NOT NULL,
  video_url text NOT NULL CHECK (video_url ~* '^https?://'),
  thumbnail_url text,
  featured boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_videos_published_featured_order
  ON public.videos (published, featured DESC, display_order);

DROP TRIGGER IF EXISTS trg_videos_updated_at ON public.videos;
CREATE TRIGGER trg_videos_updated_at
  BEFORE UPDATE ON public.videos
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Live Shows / Events
CREATE TABLE IF NOT EXISTS public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name text NOT NULL CHECK (char_length(trim(event_name)) >= 2),
  venue text NOT NULL CHECK (char_length(trim(venue)) >= 2),
  city text NOT NULL CHECK (char_length(trim(city)) >= 2),
  event_date date NOT NULL,
  event_time text NOT NULL CHECK (char_length(trim(event_time)) >= 2),
  ticket_url text CHECK (ticket_url IS NULL OR ticket_url = '' OR ticket_url ~* '^https?://'),
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_events_published_date
  ON public.events (published, event_date);

DROP TRIGGER IF EXISTS trg_events_updated_at ON public.events;
CREATE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. Social Links
CREATE TABLE IF NOT EXISTS public.social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL UNIQUE CHECK (platform IN ('instagram', 'youtube', 'facebook', 'x')),
  url text CHECK (url IS NULL OR url = '' OR url ~* '^https?://'),
  display_order integer NOT NULL DEFAULT 0,
  enabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_social_links_enabled_order
  ON public.social_links (enabled, display_order);

DROP TRIGGER IF EXISTS trg_social_links_updated_at ON public.social_links;
CREATE TRIGGER trg_social_links_updated_at
  BEFORE UPDATE ON public.social_links
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. Booking Inquiries (Public INSERT, Owner-only SELECT/UPDATE/DELETE)
CREATE TABLE IF NOT EXISTS public.booking_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name text NOT NULL CHECK (char_length(trim(sender_name)) BETWEEN 2 AND 100),
  sender_email text NOT NULL CHECK (sender_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  sender_phone text CHECK (sender_phone IS NULL OR char_length(trim(sender_phone)) BETWEEN 7 AND 25),
  event_type text NOT NULL CHECK (
    event_type IN (
      'College Festival',
      'Corporate Event',
      'Comedy Lineup',
      'Private Show',
      'Collaboration',
      'Other'
    )
  ),
  event_date date,
  location text CHECK (location IS NULL OR char_length(trim(location)) <= 150),
  message text NOT NULL CHECK (char_length(trim(message)) BETWEEN 15 AND 2000),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_booking_inquiries_status_created
  ON public.booking_inquiries (status, created_at DESC);

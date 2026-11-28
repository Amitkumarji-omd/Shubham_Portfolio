-- 004_seed_initial_data.sql
-- Seeds verified initial portfolio content for Shubham Pratap Verma (idempotent)

INSERT INTO public.site_settings (
  site_title,
  hero_heading,
  hero_subtitle,
  hero_cta_primary_text,
  hero_cta_primary_link,
  hero_cta_secondary_text,
  hero_cta_secondary_link,
  hero_image,
  about_intro,
  about_text,
  comedy_style,
  profile_image,
  booking_heading,
  booking_message,
  booking_email,
  booking_phone,
  footer_text,
  seo_title,
  seo_description,
  published
)
SELECT
  'Shubham Pratap Verma',
  '30+ Open Mics. A Thousand Punchlines. Still Warming Up.',
  'Stand-up comedian. Content creator. Making people laugh, one punchline at a time.',
  'Watch My Comedy',
  '#comedy',
  'Book Me for a Show',
  '#contact',
  NULL,
  'Stand-up Comedian | Content Creator | B.Com Graduate',
  E'Shubham Pratap Verma is a stand-up comedian and content creator who finds comedy in the everyday chaos of life.\n\nWith over 30 open mic performances behind him, Shubham has been steadily building his stage experience and developing his voice as a performer.\n\nHe has performed at The Habitat and been part of a comedy lineup at The Laugh Store.\n\nCurrently performing 2–3 open mics a week, he continues to write, experiment, meet fellow comedians, and discover what makes an audience laugh.\n\nHis comedy style is versatile, evolving, and driven by his own observations of life.',
  'Mixed & observational — steadily shaping his signature voice.',
  NULL,
  'Got an Event? Let''s Make It Funny.',
  'Available for college festivals, corporate events, comedy lineups, private shows, and creative collaborations.',
  'shubhampratapjnvbrl00@gmail.com',
  '+91 6388032441',
  'Shubham Pratap Verma. All rights reserved.',
  'Shubham Pratap Verma — Stand-Up Comedian & Content Creator',
  'Official portfolio of Indian stand-up comedian and content creator Shubham Pratap Verma.',
  true
WHERE NOT EXISTS (SELECT 1 FROM public.site_settings);

-- Seed verified stage experience milestones only if table is empty
INSERT INTO public.achievements (title, description, venue, achievement_date, image_url, display_order, published)
SELECT v.title, v.description, v.venue, v.achievement_date, v.image_url, v.display_order, v.published
FROM (
  VALUES
    (
      '30+ Open Mic Performances',
      'Stepped onto stage over 30 times, testing new bits, sharpening timing, and learning what lands with live rooms.',
      'Multiple Comedy Rooms',
      'Ongoing Journey',
      NULL::text,
      1,
      true
    ),
    (
      'Performed at The Habitat',
      'Took the stage at one of the country''s most respected live comedy venues, refining delivery in front of attentive comedy crowds.',
      'The Habitat',
      'Live Stage',
      NULL::text,
      2,
      true
    ),
    (
      'Lineup Spot at The Laugh Store',
      'Performed as part of a live comedy lineup at The Laugh Store, sharing the evening with fellow comics.',
      'The Laugh Store',
      'Comedy Lineup',
      NULL::text,
      3,
      true
    ),
    (
      'Regular Stage Performer',
      'Consistently hits 2–3 open mics every week while writing fresh material and connecting with fellow comedians.',
      '2–3 Open Mics / Week',
      'Active Routine',
      NULL::text,
      4,
      true
    )
) AS v(title, description, venue, achievement_date, image_url, display_order, published)
WHERE NOT EXISTS (SELECT 1 FROM public.achievements);

-- Seed verified YouTube video only if table is empty
INSERT INTO public.videos (title, description, video_url, thumbnail_url, featured, display_order, published)
SELECT
  'Stand-Up Set — Shubham Pratap Verma',
  'Watch Shubham live on stage finding humor in everyday observations and unexpected moments.',
  'https://youtu.be/sqZpBJi7oD8',
  'https://i.ytimg.com/vi/sqZpBJi7oD8/hqdefault.jpg',
  true,
  1,
  true
WHERE NOT EXISTS (SELECT 1 FROM public.videos);

-- Seed social platforms (only confirmed URLs enabled; unconfirmed platforms remain disabled)
INSERT INTO public.social_links (platform, url, display_order, enabled)
VALUES
  ('instagram', 'https://www.instagram.com/shubhamjnvian/', 1, true),
  ('youtube', 'https://youtu.be/sqZpBJi7oD8', 2, true),
  ('facebook', NULL, 3, false),
  ('x', NULL, 4, false)
ON CONFLICT (platform) DO NOTHING;

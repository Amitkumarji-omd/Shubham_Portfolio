-- Education & Teaching Journey settings table with RLS
CREATE TABLE IF NOT EXISTS public.education_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hero_heading text NOT NULL DEFAULT 'Beyond the Stage, Into the Classroom.',
  hero_subtitle text NOT NULL DEFAULT 'Learning never stops, and neither does the passion for sharing knowledge. Alongside his journey in comedy, Shubham Pratap Verma has explored teaching, learning, and discovering new ideas.',
  teacher_image text,
  qualification_title text NOT NULL DEFAULT 'Bachelor of Commerce (B.Com)',
  qualification_status text NOT NULL DEFAULT 'Graduate',
  qualification_description text NOT NULL DEFAULT 'Shubham Pratap Verma is a Bachelor of Commerce graduate with an academic foundation in commerce and business-related studies.',
  institution_name text NOT NULL DEFAULT '',
  graduation_year text NOT NULL DEFAULT '',
  teaching_heading text NOT NULL DEFAULT 'One Year of Teaching Experience',
  teaching_summary text NOT NULL DEFAULT 'Teaching has been an important part of Shubham''s journey. With approximately one year of experience across schools and coaching centres, he has developed an interest in explaining concepts, interacting with students, and making learning more engaging.',
  total_experience text NOT NULL DEFAULT '1 Year',
  school_experience_details text NOT NULL DEFAULT 'Classroom teaching experience in schools, focusing on clear concept explanation and student engagement.',
  coaching_experience_details text NOT NULL DEFAULT 'Coaching centre teaching experience, helping students understand topics in an interactive and approachable way.',
  demo_video_url text NOT NULL DEFAULT 'https://youtu.be/dDowOHO-T44',
  demo_video_description text NOT NULL DEFAULT 'A demonstration of Shubham''s teaching style, classroom presence, and approach to breaking down concepts clearly.',
  curiosity_heading text NOT NULL DEFAULT 'Always Learning. Always Exploring.',
  curiosity_description text NOT NULL DEFAULT 'Education doesn''t end with graduation. Shubham believes in continuously exploring new ideas, understanding emerging technologies, and expanding his knowledge. His curiosity about fields like Artificial Intelligence reflects his enthusiasm for lifelong learning.',
  interests jsonb NOT NULL DEFAULT '[
    {"title": "Lifelong Learning", "description": "Always curious about discovering new concepts and developing new skills."},
    {"title": "Technology & AI", "description": "Interested in exploring Artificial Intelligence and emerging technologies."},
    {"title": "Creative Thinking", "description": "Bringing curiosity, communication, and creativity into everyday learning."}
  ]'::jsonb,
  philosophy_quote text NOT NULL DEFAULT 'Learning gives you knowledge. Teaching gives you the opportunity to share it.',
  philosophy_support text NOT NULL DEFAULT 'From academic learning to classroom experiences and creative exploration, every experience contributes to personal growth.',
  show_academic_section boolean NOT NULL DEFAULT true,
  show_teaching_section boolean NOT NULL DEFAULT true,
  show_demo_section boolean NOT NULL DEFAULT true,
  show_curiosity_section boolean NOT NULL DEFAULT true,
  show_philosophy_section boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.education_settings ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Public can read education_settings"
  ON public.education_settings
  FOR SELECT
  USING (true);

-- Authenticated owner write access
CREATE POLICY "Owner can manage education_settings"
  ON public.education_settings
  FOR ALL
  TO authenticated
  USING (auth.uid() IN (SELECT id FROM public.owner_profiles WHERE role = 'owner'))
  WITH CHECK (auth.uid() IN (SELECT id FROM public.owner_profiles WHERE role = 'owner'));

export type SocialPlatform = 'instagram' | 'youtube' | 'facebook' | 'x';

export type BookingEventType =
  | 'College Festival'
  | 'Corporate Event'
  | 'Comedy Lineup'
  | 'Private Show'
  | 'Collaboration'
  | 'Other';

export type BookingInquiryStatus = 'new' | 'reviewed' | 'archived';

export interface SiteSettings {
  id: string;
  site_title: string;
  hero_heading: string;
  hero_subtitle: string;
  hero_cta_primary_text: string;
  hero_cta_primary_link: string;
  hero_cta_secondary_text: string;
  hero_cta_secondary_link: string;
  hero_image: string | null;
  about_intro: string;
  about_text: string;
  comedy_style: string;
  profile_image: string | null;
  booking_heading: string;
  booking_message: string;
  booking_email: string;
  booking_phone: string;
  footer_text: string;
  seo_title: string;
  seo_description: string;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  venue: string | null;
  achievement_date: string | null;
  image_url: string | null;
  display_order: number;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  video_url: string;
  thumbnail_url: string | null;
  featured: boolean;
  display_order: number;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface EventItem {
  id: string;
  event_name: string;
  venue: string;
  city: string;
  event_date: string;
  event_time: string;
  ticket_url: string | null;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  url: string | null;
  display_order: number;
  enabled: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface BookingFormData {
  sender_name: string;
  sender_email: string;
  sender_phone?: string;
  event_type: BookingEventType;
  event_date?: string;
  location?: string;
  message: string;
}

export interface BookingInquiry extends BookingFormData {
  id: string;
  status: BookingInquiryStatus;
  created_at: string;
}

export interface OwnerProfile {
  id: string;
  email: string;
  full_name: string;
  role: 'owner';
  created_at?: string;
}

export interface EducationInterest {
  title: string;
  description: string;
}

export interface EducationSettings {
  id: string;
  hero_heading: string;
  hero_subtitle: string;
  teacher_image: string | null;
  qualification_title: string;
  qualification_status: string;
  qualification_description: string;
  institution_name: string;
  graduation_year: string;
  teaching_heading: string;
  teaching_summary: string;
  total_experience: string;
  school_experience_details: string;
  coaching_experience_details: string;
  demo_video_url: string;
  demo_video_description: string;
  curiosity_heading: string;
  curiosity_description: string;
  interests: EducationInterest[];
  philosophy_quote: string;
  philosophy_support: string;
  show_academic_section: boolean;
  show_teaching_section: boolean;
  show_demo_section: boolean;
  show_curiosity_section: boolean;
  show_philosophy_section: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PortfolioBundle {
  settings: SiteSettings | null;
  achievements: Achievement[];
  videos: VideoItem[];
  events: EventItem[];
  socialLinks: SocialLink[];
}

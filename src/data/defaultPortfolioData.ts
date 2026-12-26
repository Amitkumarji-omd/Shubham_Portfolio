import type {
  Achievement,
  EducationSettings,
  EventItem,
  SiteSettings,
  SocialLink,
  VideoItem,
} from '../types/portfolio';

export const DEFAULT_EDUCATION_SETTINGS: EducationSettings = {
  id: 'seed-education-default',
  hero_heading: 'Beyond the Stage, Into the Classroom.',
  hero_subtitle:
    'Learning never stops, and neither does the passion for sharing knowledge. Alongside his journey in comedy, Shubham Pratap Verma has explored teaching, learning, and discovering new ideas.',
  teacher_image: '/images/shubham-teacher.webp',
  qualification_title: 'Bachelor of Commerce (B.Com)',
  qualification_status: 'Graduate',
  qualification_description:
    'Shubham Pratap Verma is a Bachelor of Commerce graduate with an academic foundation in commerce and business-related studies.',
  institution_name: '',
  graduation_year: '',
  teaching_heading: 'One Year of Teaching Experience',
  teaching_summary:
    "Teaching has been an important part of Shubham's journey. With approximately one year of experience across schools and coaching centres, he has developed an interest in explaining concepts, interacting with students, and making learning more engaging.",
  total_experience: '1 Year',
  school_experience_details:
    'Classroom teaching experience in schools, focusing on clear concept explanation and student engagement.',
  coaching_experience_details:
    'Coaching centre teaching experience, helping students understand topics in an interactive and approachable way.',
  demo_video_url: 'https://youtu.be/dDowOHO-T44',
  demo_video_description:
    "A demonstration of Shubham's teaching style, classroom presence, and approach to breaking down concepts clearly.",
  curiosity_heading: 'Always Learning. Always Exploring.',
  curiosity_description:
    "Education doesn't end with graduation. Shubham believes in continuously exploring new ideas, understanding emerging technologies, and expanding his knowledge. His curiosity about fields like Artificial Intelligence reflects his enthusiasm for lifelong learning.",
  interests: [
    {
      title: 'Lifelong Learning',
      description:
        'Always curious about discovering new concepts and developing new skills.',
    },
    {
      title: 'Technology & AI',
      description:
        'Interested in exploring Artificial Intelligence and emerging technologies.',
    },
    {
      title: 'Creative Thinking',
      description:
        'Bringing curiosity, communication, and creativity into everyday learning.',
    },
  ],
  philosophy_quote:
    'Learning gives you knowledge. Teaching gives you the opportunity to share it.',
  philosophy_support:
    'From academic learning to classroom experiences and creative exploration, every experience contributes to personal growth.',
  show_academic_section: true,
  show_teaching_section: true,
  show_demo_section: true,
  show_curiosity_section: true,
  show_philosophy_section: true,
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 'seed-settings-default',
  site_title: 'Shubham Pratap Verma',
  hero_heading: '30+ Open Mics. A Thousand Punchlines. Still Warming Up.',
  hero_subtitle:
    'Stand-up comedian. Content creator. Making people laugh, one punchline at a time.',
  hero_cta_primary_text: 'Watch My Comedy',
  hero_cta_primary_link: '#comedy',
  hero_cta_secondary_text: 'Book Me for a Show',
  hero_cta_secondary_link: '#contact',
  hero_image: '/images/shubham-hero.jpg',
  about_intro: 'Stand-up Comedian | Content Creator | B.Com Graduate',
  about_text: `Shubham Pratap Verma is a stand-up comedian and content creator who finds comedy in the everyday chaos of life.

With over 30 open mic performances behind him, Shubham has been steadily building his stage experience and developing his voice as a performer.

He has performed at The Habitat and been part of a comedy lineup at The Laugh Store.

Currently performing 2–3 open mics a week, he continues to write, experiment, meet fellow comedians, and discover what makes an audience laugh.

His comedy style is versatile, evolving, and driven by his own observations of life.`,
  comedy_style: 'Mixed & observational — steadily shaping his signature voice.',
  profile_image: '/images/shubham-about.jpg',
  booking_heading: "Got an Event? Let's Make It Funny.",
  booking_message:
    'Available for college festivals, corporate events, comedy lineups, private shows, and creative collaborations.',
  booking_email: 'iamak.182007@gmail.com',
  booking_phone: '+91 6388032441',
  footer_text: 'Shubham Pratap Verma. All rights reserved.',
  seo_title: 'Shubham Pratap Verma — Stand-Up Comedian & Content Creator',
  seo_description:
    'Official portfolio of Indian stand-up comedian and content creator Shubham Pratap Verma.',
  published: true,
};

export const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach-1',
    title: '30+ Open Mic Performances',
    description:
      'Stepped onto stage over 30 times, testing new bits, sharpening timing, and learning what lands with live rooms.',
    venue: 'Multiple Comedy Rooms',
    achievement_date: 'Ongoing Journey',
    image_url: '/images/shubham-live-wave.jpg',
    display_order: 1,
    published: true,
  },
  {
    id: 'ach-2',
    title: 'Performed at The Habitat',
    description:
      'Took the stage at one of the country’s most respected live comedy venues, refining delivery in front of attentive comedy crowds.',
    venue: 'The Habitat, Mumbai',
    achievement_date: 'Live Stage',
    image_url: '/images/shubham-habitat.jpg',
    display_order: 2,
    published: true,
  },
  {
    id: 'ach-3',
    title: 'Lineup Spot at The Laugh Store',
    description:
      'Performed as part of a live comedy lineup at The Laugh Store, sharing the evening with fellow comics.',
    venue: 'The Laugh Store',
    achievement_date: 'Comedy Lineup',
    image_url: '/images/shubham-about.jpg',
    display_order: 3,
    published: true,
  },
  {
    id: 'ach-4',
    title: 'Regular Stage Performer',
    description:
      'Consistently hits 2–3 open mics every week while writing fresh material and connecting with fellow comedians.',
    venue: '2–3 Open Mics / Week',
    achievement_date: 'Active Routine',
    image_url: '/images/shubham-hero.jpg',
    display_order: 4,
    published: true,
  },
];

export const DEFAULT_VIDEOS: VideoItem[] = [
  {
    id: 'vid-1',
    title: 'Stand-Up Set — Shubham Pratap Verma',
    description:
      'Watch Shubham live on stage finding humor in everyday observations and unexpected moments.',
    video_url: 'https://youtu.be/sqZpBJi7oD8',
    thumbnail_url: 'https://i.ytimg.com/vi/sqZpBJi7oD8/hqdefault.jpg',
    featured: true,
    display_order: 1,
    published: true,
  },
];

export const DEFAULT_EVENTS: EventItem[] = [];

export const DEFAULT_SOCIAL_LINKS: SocialLink[] = [
  {
    id: 'soc-ig',
    platform: 'instagram',
    url: 'https://www.instagram.com/shubhamjnvian/',
    display_order: 1,
    enabled: true,
  },
  {
    id: 'soc-yt',
    platform: 'youtube',
    url: 'https://youtu.be/sqZpBJi7oD8',
    display_order: 2,
    enabled: true,
  },
  {
    id: 'soc-fb',
    platform: 'facebook',
    url: null,
    display_order: 3,
    enabled: false,
  },
  {
    id: 'soc-x',
    platform: 'x',
    url: null,
    display_order: 4,
    enabled: false,
  },
];

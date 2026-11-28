import { z } from 'zod';
import { isSafeExternalUrl } from '../utils/url';

const optionalHttpUrl = z
  .string()
  .trim()
  .refine(
    (val) => val === '' || isSafeExternalUrl(val),
    'Enter a valid http:// or https:// URL.'
  );

const optionalImageUrl = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('/') ||
      val.startsWith('data:image/') ||
      val.startsWith('blob:') ||
      isSafeExternalUrl(val),
    'Enter a valid image URL (https://), local path (/images/...), or uploaded file.'
  );

const ctaLinkSchema = z
  .string()
  .trim()
  .min(1, 'CTA link is required.')
  .refine(
    (val) => val.startsWith('#') || val.startsWith('/') || isSafeExternalUrl(val),
    'Use a section anchor (#comedy), path (/), or valid https:// URL.'
  );

export const homepageEditorSchema = z.object({
  hero_heading: z
    .string()
    .trim()
    .min(3, 'Hero heading must be at least 3 characters.')
    .max(160, 'Hero heading must be under 160 characters.'),
  hero_subtitle: z
    .string()
    .trim()
    .min(3, 'Hero subtitle must be at least 3 characters.')
    .max(300, 'Hero subtitle must be under 300 characters.'),
  hero_cta_primary_text: z.string().trim().min(2, 'Primary button text is required.').max(40),
  hero_cta_primary_link: ctaLinkSchema,
  hero_cta_secondary_text: z.string().trim().min(2, 'Secondary button text is required.').max(40),
  hero_cta_secondary_link: ctaLinkSchema,
  hero_image: optionalImageUrl,
  profile_image: optionalImageUrl,
});

export const aboutEditorSchema = z.object({
  about_intro: z.string().trim().min(3, 'Introduction line is required.').max(200),
  comedy_style: z.string().trim().min(3, 'Comedy style is required.').max(240),
  about_text: z.string().trim().min(20, 'Biography must be at least 20 characters.').max(5000),
  profile_image: optionalImageUrl,
});

export const contactEditorSchema = z.object({
  booking_heading: z.string().trim().min(3, 'Heading is required.').max(140),
  booking_message: z.string().trim().min(5, 'Booking message is required.').max(500),
  booking_email: z.string().trim().email('Enter a valid booking email address.'),
  booking_phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{7,25}$/, 'Enter a valid phone number.'),
});

export const websiteSettingsSchema = z.object({
  site_title: z.string().trim().min(2, 'Website title is required.').max(100),
  seo_title: z.string().trim().min(3, 'SEO title is required.').max(120),
  seo_description: z.string().trim().min(10, 'SEO description must be at least 10 characters.').max(320),
  footer_text: z.string().trim().min(3, 'Footer text is required.').max(200),
  published: z.boolean(),
});

export const achievementSchema = z.object({
  title: z.string().trim().min(2, 'Title is required.').max(120),
  description: z.string().trim().min(5, 'Description must be at least 5 characters.').max(1000),
  venue: z.string().trim().max(120),
  achievement_date: z.string().trim().max(60),
  image_url: optionalImageUrl,
  published: z.boolean(),
});

export const videoSchema = z.object({
  title: z.string().trim().min(2, 'Video title is required.').max(140),
  description: z.string().trim().min(3, 'Description is required.').max(1000),
  video_url: z
    .string()
    .trim()
    .refine(isSafeExternalUrl, 'Enter a valid YouTube https:// URL.'),
  thumbnail_url: optionalImageUrl,
  featured: z.boolean(),
  published: z.boolean(),
});

export const eventSchema = z.object({
  event_name: z.string().trim().min(2, 'Event name is required.').max(140),
  venue: z.string().trim().min(2, 'Venue is required.').max(140),
  city: z.string().trim().min(2, 'City is required.').max(100),
  event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Select a valid date.'),
  event_time: z.string().trim().min(2, 'Event time is required.').max(50),
  ticket_url: optionalHttpUrl,
  published: z.boolean(),
});

export const socialLinkItemSchema = z
  .object({
    id: z.string(),
    platform: z.enum(['instagram', 'youtube', 'facebook', 'x']),
    url: z.string().trim(),
    enabled: z.boolean(),
    display_order: z.number().int(),
  })
  .superRefine((val, ctx) => {
    if (val.url !== '' && !isSafeExternalUrl(val.url)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter a valid https:// URL.',
        path: ['url'],
      });
    }
    if (val.enabled && !isSafeExternalUrl(val.url)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'A valid https:// URL is required before enabling this platform.',
        path: ['url'],
      });
    }
  });

export const socialLinksFormSchema = z.object({
  links: z.array(socialLinkItemSchema),
});

export type HomepageEditorValues = z.infer<typeof homepageEditorSchema>;
export type AboutEditorValues = z.infer<typeof aboutEditorSchema>;
export type ContactEditorValues = z.infer<typeof contactEditorSchema>;
export type WebsiteSettingsValues = z.infer<typeof websiteSettingsSchema>;
export type AchievementFormValues = z.infer<typeof achievementSchema>;
export type VideoFormValues = z.infer<typeof videoSchema>;
export type EventFormValues = z.infer<typeof eventSchema>;
export type SocialLinksFormValues = z.infer<typeof socialLinksFormSchema>;

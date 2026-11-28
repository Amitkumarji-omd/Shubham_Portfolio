import { isSupabaseConfigured, requireSupabaseClient } from '../lib/supabase';
import { bookingSchema } from '../schemas/bookingSchema';
import type {
  Achievement,
  BookingFormData,
  EventItem,
  PortfolioBundle,
  SiteSettings,
  SocialLink,
  VideoItem,
} from '../types/portfolio';

export async function fetchPublicPortfolio(): Promise<PortfolioBundle> {
  const client = requireSupabaseClient();
  const todayIso = new Date().toISOString().slice(0, 10);

  const [settingsRes, achievementsRes, videosRes, eventsRes, socialRes] =
    await Promise.all([
      client
        .from('site_settings')
        .select('*')
        .eq('published', true)
        .limit(1)
        .maybeSingle(),
      client
        .from('achievements')
        .select('*')
        .eq('published', true)
        .order('display_order', { ascending: true }),
      client
        .from('videos')
        .select('*')
        .eq('published', true)
        .order('featured', { ascending: false })
        .order('display_order', { ascending: true }),
      client
        .from('events')
        .select('*')
        .eq('published', true)
        .gte('event_date', todayIso)
        .order('event_date', { ascending: true }),
      client
        .from('social_links')
        .select('*')
        .eq('enabled', true)
        .order('display_order', { ascending: true }),
    ]);

  if (settingsRes.error) {
    throw new Error(`Failed to load site settings: ${settingsRes.error.message}`);
  }
  if (achievementsRes.error) {
    throw new Error(
      `Failed to load achievements: ${achievementsRes.error.message}`
    );
  }
  if (videosRes.error) {
    throw new Error(`Failed to load videos: ${videosRes.error.message}`);
  }
  if (eventsRes.error) {
    throw new Error(`Failed to load events: ${eventsRes.error.message}`);
  }
  if (socialRes.error) {
    throw new Error(
      `Failed to load social links: ${socialRes.error.message}`
    );
  }

  return {
    settings: (settingsRes.data as SiteSettings | null) ?? null,
    achievements: (achievementsRes.data as Achievement[]) ?? [],
    videos: (videosRes.data as VideoItem[]) ?? [],
    events: (eventsRes.data as EventItem[]) ?? [],
    socialLinks: (socialRes.data as SocialLink[]) ?? [],
  };
}

export async function submitBookingInquiry(
  rawData: BookingFormData
): Promise<void> {
  const parsed = bookingSchema.safeParse({
    ...rawData,
    sender_phone: rawData.sender_phone ?? '',
    event_date: rawData.event_date ?? '',
    location: rawData.location ?? '',
  });

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Invalid booking input.';
    throw new Error(firstIssue);
  }

  // 1. Always record in localStorage for zero data loss and immediate local accessibility
  try {
    const existing = JSON.parse(
      localStorage.getItem('shubham_booking_inquiries') || '[]'
    );
    const newRecord = {
      id: `inq-${Date.now()}`,
      created_at: new Date().toISOString(),
      sender_name: parsed.data.sender_name,
      sender_email: parsed.data.sender_email,
      sender_phone: parsed.data.sender_phone || null,
      event_type: parsed.data.event_type,
      event_date: parsed.data.event_date || null,
      location: parsed.data.location || null,
      message: parsed.data.message,
      status: 'new',
    };
    localStorage.setItem(
      'shubham_booking_inquiries',
      JSON.stringify([newRecord, ...existing])
    );
  } catch (storageErr) {
    console.warn('Local storage write warning:', storageErr);
  }

  // 2. If Supabase is connected, persist to live database
  if (isSupabaseConfigured) {
    const client = requireSupabaseClient();
    const { error } = await client.from('booking_inquiries').insert({
      sender_name: parsed.data.sender_name,
      sender_email: parsed.data.sender_email,
      sender_phone: parsed.data.sender_phone || null,
      event_type: parsed.data.event_type,
      event_date: parsed.data.event_date || null,
      location: parsed.data.location || null,
      message: parsed.data.message,
      status: 'new',
    });

    if (error) {
      throw new Error(
        `Unable to save inquiry to database: ${error.message}`
      );
    }
  }
}

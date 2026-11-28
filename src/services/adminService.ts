import { isSupabaseConfigured, requireSupabaseClient } from '../lib/supabase';
import {
  DEFAULT_ACHIEVEMENTS,
  DEFAULT_EVENTS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SOCIAL_LINKS,
  DEFAULT_VIDEOS,
} from '../data/defaultPortfolioData';
import type {
  Achievement,
  BookingInquiry,
  BookingInquiryStatus,
  EventItem,
  SiteSettings,
  SocialLink,
  VideoItem,
} from '../types/portfolio';

export interface AdminPortfolioData {
  settings: SiteSettings | null;
  achievements: Achievement[];
  videos: VideoItem[];
  events: EventItem[];
  socialLinks: SocialLink[];
  inquiries: BookingInquiry[];
}

function notifyPortfolioUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('portfolio-updated'));
    window.dispatchEvent(new Event('storage'));
  }
}

export async function fetchAdminPortfolio(): Promise<AdminPortfolioData> {
  const localInquiries: BookingInquiry[] = (() => {
    try {
      const raw = JSON.parse(
        localStorage.getItem('shubham_booking_inquiries') || '[]'
      ) as BookingInquiry[];
      const deduped = raw.filter((item, index, self) =>
        index === self.findIndex((other) =>
          other.id === item.id ||
          (other.sender_email === item.sender_email &&
           other.message === item.message &&
           other.event_type === item.event_type)
        )
      );
      if (deduped.length !== raw.length) {
        localStorage.setItem('shubham_booking_inquiries', JSON.stringify(deduped));
      }
      return deduped;
    } catch {
      return [];
    }
  })();

  if (!isSupabaseConfigured) {
    const localSettings: SiteSettings = (() => {
      try {
        const s = localStorage.getItem('shubham_site_settings');
        return s ? { ...DEFAULT_SITE_SETTINGS, ...JSON.parse(s) } : DEFAULT_SITE_SETTINGS;
      } catch {
        return DEFAULT_SITE_SETTINGS;
      }
    })();

    const localAchievements: Achievement[] = (() => {
      try {
        const s = localStorage.getItem('shubham_achievements');
        return s ? JSON.parse(s) : DEFAULT_ACHIEVEMENTS;
      } catch {
        return DEFAULT_ACHIEVEMENTS;
      }
    })();

    const localVideos: VideoItem[] = (() => {
      try {
        const s = localStorage.getItem('shubham_videos');
        return s ? JSON.parse(s) : DEFAULT_VIDEOS;
      } catch {
        return DEFAULT_VIDEOS;
      }
    })();

    const localEvents: EventItem[] = (() => {
      try {
        const s = localStorage.getItem('shubham_events');
        return s ? JSON.parse(s) : DEFAULT_EVENTS;
      } catch {
        return DEFAULT_EVENTS;
      }
    })();

    const localSocialLinks: SocialLink[] = (() => {
      try {
        const s = localStorage.getItem('shubham_social_links');
        return s ? JSON.parse(s) : DEFAULT_SOCIAL_LINKS;
      } catch {
        return DEFAULT_SOCIAL_LINKS;
      }
    })();

    return {
      settings: localSettings,
      achievements: localAchievements,
      videos: localVideos,
      events: localEvents,
      socialLinks: localSocialLinks,
      inquiries: localInquiries,
    };
  }

  const client = requireSupabaseClient();

  const [
    settingsRes,
    achievementsRes,
    videosRes,
    eventsRes,
    socialRes,
    inquiriesRes,
  ] = await Promise.all([
    client.from('site_settings').select('*').limit(1).maybeSingle(),
    client
      .from('achievements')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
    client
      .from('videos')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
    client
      .from('events')
      .select('*')
      .order('event_date', { ascending: true }),
    client
      .from('social_links')
      .select('*')
      .order('display_order', { ascending: true }),
    client
      .from('booking_inquiries')
      .select('*')
      .order('created_at', { ascending: false }),
  ]);

  if (settingsRes.error) throw new Error(settingsRes.error.message);
  if (achievementsRes.error) throw new Error(achievementsRes.error.message);
  if (videosRes.error) throw new Error(videosRes.error.message);
  if (eventsRes.error) throw new Error(eventsRes.error.message);
  if (socialRes.error) throw new Error(socialRes.error.message);
  if (inquiriesRes.error) throw new Error(inquiriesRes.error.message);

  const dbInquiries = (inquiriesRes.data as BookingInquiry[]) ?? [];
  const seenIds = new Set(dbInquiries.map((i) => i.id));
  const mergedInquiries = [
    ...dbInquiries,
    ...localInquiries.filter((i) => !seenIds.has(i.id)),
  ];

  return {
    settings: (settingsRes.data as SiteSettings | null) ?? DEFAULT_SITE_SETTINGS,
    achievements:
      (achievementsRes.data as Achievement[])?.length > 0
        ? (achievementsRes.data as Achievement[])
        : DEFAULT_ACHIEVEMENTS,
    videos:
      (videosRes.data as VideoItem[])?.length > 0
        ? (videosRes.data as VideoItem[])
        : DEFAULT_VIDEOS,
    events: (eventsRes.data as EventItem[]) ?? [],
    socialLinks:
      (socialRes.data as SocialLink[])?.length > 0
        ? (socialRes.data as SocialLink[])
        : DEFAULT_SOCIAL_LINKS,
    inquiries: mergedInquiries,
  };
}

export async function updateSiteSettings(
  settingsId: string,
  patch: Partial<Omit<SiteSettings, 'id' | 'created_at' | 'updated_at'>>
): Promise<SiteSettings> {
  if (!isSupabaseConfigured) {
    try {
      const s = localStorage.getItem('shubham_site_settings');
      const current = s ? JSON.parse(s) : DEFAULT_SITE_SETTINGS;
      const updated = {
        ...current,
        ...patch,
        id: settingsId,
        updated_at: new Date().toISOString(),
      };
      localStorage.setItem('shubham_site_settings', JSON.stringify(updated));
      notifyPortfolioUpdate();
      return updated as SiteSettings;
    } catch {
      return { ...DEFAULT_SITE_SETTINGS, ...patch, id: settingsId } as SiteSettings;
    }
  }

  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('site_settings')
    .update(patch)
    .eq('id', settingsId)
    .select('*')
    .single();

  if (error) {
    throw new Error(`Failed to save settings: ${error.message}`);
  }
  return data as SiteSettings;
}

// ACHIEVEMENTS CRUD & REORDER
export async function createAchievement(
  payload: Omit<Achievement, 'id' | 'created_at' | 'updated_at'>
): Promise<Achievement> {
  if (!isSupabaseConfigured) {
    const list: Achievement[] = (() => {
      try {
        const s = localStorage.getItem('shubham_achievements');
        return s ? JSON.parse(s) : [...DEFAULT_ACHIEVEMENTS];
      } catch {
        return [...DEFAULT_ACHIEVEMENTS];
      }
    })();
    const item: Achievement = {
      ...payload,
      id: `ach-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    list.push(item);
    localStorage.setItem('shubham_achievements', JSON.stringify(list));
    notifyPortfolioUpdate();
    return item;
  }

  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('achievements')
    .insert(payload)
    .select('*')
    .single();

  if (error) throw new Error(`Failed to add achievement: ${error.message}`);
  return data as Achievement;
}

export async function updateAchievement(
  id: string,
  patch: Partial<Omit<Achievement, 'id' | 'created_at' | 'updated_at'>>
): Promise<Achievement> {
  if (!isSupabaseConfigured) {
    const list: Achievement[] = (() => {
      try {
        const s = localStorage.getItem('shubham_achievements');
        return s ? JSON.parse(s) : [...DEFAULT_ACHIEVEMENTS];
      } catch {
        return [...DEFAULT_ACHIEVEMENTS];
      }
    })();
    let updatedItem: Achievement = { ...list[0], ...patch, id };
    const updated = list.map((item) => {
      if (item.id === id) {
        updatedItem = { ...item, ...patch, id, updated_at: new Date().toISOString() };
        return updatedItem;
      }
      return item;
    });
    localStorage.setItem('shubham_achievements', JSON.stringify(updated));
    notifyPortfolioUpdate();
    return updatedItem;
  }

  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('achievements')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(`Failed to update achievement: ${error.message}`);
  return data as Achievement;
}

export async function deleteAchievement(id: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const list: Achievement[] = (() => {
      try {
        const s = localStorage.getItem('shubham_achievements');
        return s ? JSON.parse(s) : [...DEFAULT_ACHIEVEMENTS];
      } catch {
        return [...DEFAULT_ACHIEVEMENTS];
      }
    })();
    const filtered = list.filter((item) => item.id !== id);
    localStorage.setItem('shubham_achievements', JSON.stringify(filtered));
    notifyPortfolioUpdate();
    return;
  }

  const client = requireSupabaseClient();
  const { error } = await client.from('achievements').delete().eq('id', id);
  if (error) throw new Error(`Failed to delete achievement: ${error.message}`);
}

export async function swapOrder(
  table: 'achievements' | 'videos',
  first: { id: string; display_order: number },
  second: { id: string; display_order: number }
): Promise<void> {
  if (!isSupabaseConfigured) {
    const key = table === 'achievements' ? 'shubham_achievements' : 'shubham_videos';
    const defaults = table === 'achievements' ? DEFAULT_ACHIEVEMENTS : DEFAULT_VIDEOS;
    try {
      const s = localStorage.getItem(key);
      const list = (s ? JSON.parse(s) : [...defaults]) as Array<{ id: string; display_order: number }>;
      const firstItem = list.find((i) => i.id === first.id);
      const secondItem = list.find((i) => i.id === second.id);
      if (firstItem && secondItem) {
        const tmp = firstItem.display_order;
        firstItem.display_order = secondItem.display_order;
        secondItem.display_order = tmp;
        localStorage.setItem(key, JSON.stringify(list));
        notifyPortfolioUpdate();
      }
    } catch (e) {
      console.warn('Swap order local storage error:', e);
    }
    return;
  }

  const client = requireSupabaseClient();
  const firstNextOrder =
    first.display_order === second.display_order
      ? first.display_order + 1
      : second.display_order;
  const secondNextOrder = first.display_order;

  const [res1, res2] = await Promise.all([
    client
      .from(table)
      .update({ display_order: firstNextOrder })
      .eq('id', first.id),
    client
      .from(table)
      .update({ display_order: secondNextOrder })
      .eq('id', second.id),
  ]);

  if (res1.error) throw new Error(res1.error.message);
  if (res2.error) throw new Error(res2.error.message);
}

// VIDEOS CRUD
export async function createVideo(
  payload: Omit<VideoItem, 'id' | 'created_at' | 'updated_at'>
): Promise<VideoItem> {
  if (!isSupabaseConfigured) {
    const list: VideoItem[] = (() => {
      try {
        const s = localStorage.getItem('shubham_videos');
        return s ? JSON.parse(s) : [...DEFAULT_VIDEOS];
      } catch {
        return [...DEFAULT_VIDEOS];
      }
    })();
    const item: VideoItem = {
      ...payload,
      id: `vid-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    list.push(item);
    localStorage.setItem('shubham_videos', JSON.stringify(list));
    notifyPortfolioUpdate();
    return item;
  }

  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('videos')
    .insert(payload)
    .select('*')
    .single();

  if (error) throw new Error(`Failed to add video: ${error.message}`);
  return data as VideoItem;
}

export async function updateVideo(
  id: string,
  patch: Partial<Omit<VideoItem, 'id' | 'created_at' | 'updated_at'>>
): Promise<VideoItem> {
  if (!isSupabaseConfigured) {
    const list: VideoItem[] = (() => {
      try {
        const s = localStorage.getItem('shubham_videos');
        return s ? JSON.parse(s) : [...DEFAULT_VIDEOS];
      } catch {
        return [...DEFAULT_VIDEOS];
      }
    })();
    let updatedItem: VideoItem = { ...list[0], ...patch, id };
    const updated = list.map((item) => {
      if (item.id === id) {
        updatedItem = { ...item, ...patch, id, updated_at: new Date().toISOString() };
        return updatedItem;
      }
      return item;
    });
    localStorage.setItem('shubham_videos', JSON.stringify(updated));
    notifyPortfolioUpdate();
    return updatedItem;
  }

  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('videos')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(`Failed to update video: ${error.message}`);
  return data as VideoItem;
}

export async function deleteVideo(id: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const list: VideoItem[] = (() => {
      try {
        const s = localStorage.getItem('shubham_videos');
        return s ? JSON.parse(s) : [...DEFAULT_VIDEOS];
      } catch {
        return [...DEFAULT_VIDEOS];
      }
    })();
    const filtered = list.filter((item) => item.id !== id);
    localStorage.setItem('shubham_videos', JSON.stringify(filtered));
    notifyPortfolioUpdate();
    return;
  }

  const client = requireSupabaseClient();
  const { error } = await client.from('videos').delete().eq('id', id);
  if (error) throw new Error(`Failed to delete video: ${error.message}`);
}

// EVENTS CRUD
export async function createEvent(
  payload: Omit<EventItem, 'id' | 'created_at' | 'updated_at'>
): Promise<EventItem> {
  if (!isSupabaseConfigured) {
    const list: EventItem[] = (() => {
      try {
        const s = localStorage.getItem('shubham_events');
        return s ? JSON.parse(s) : [...DEFAULT_EVENTS];
      } catch {
        return [...DEFAULT_EVENTS];
      }
    })();
    const item: EventItem = {
      ...payload,
      id: `evt-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    list.push(item);
    localStorage.setItem('shubham_events', JSON.stringify(list));
    notifyPortfolioUpdate();
    return item;
  }

  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('events')
    .insert(payload)
    .select('*')
    .single();

  if (error) throw new Error(`Failed to add event: ${error.message}`);
  return data as EventItem;
}

export async function updateEvent(
  id: string,
  patch: Partial<Omit<EventItem, 'id' | 'created_at' | 'updated_at'>>
): Promise<EventItem> {
  if (!isSupabaseConfigured) {
    const list: EventItem[] = (() => {
      try {
        const s = localStorage.getItem('shubham_events');
        return s ? JSON.parse(s) : [...DEFAULT_EVENTS];
      } catch {
        return [...DEFAULT_EVENTS];
      }
    })();
    let updatedItem: EventItem = { ...list[0], ...patch, id };
    const updated = list.map((item) => {
      if (item.id === id) {
        updatedItem = { ...item, ...patch, id, updated_at: new Date().toISOString() };
        return updatedItem;
      }
      return item;
    });
    localStorage.setItem('shubham_events', JSON.stringify(updated));
    notifyPortfolioUpdate();
    return updatedItem;
  }

  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('events')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(`Failed to update event: ${error.message}`);
  return data as EventItem;
}

export async function deleteEvent(id: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const list: EventItem[] = (() => {
      try {
        const s = localStorage.getItem('shubham_events');
        return s ? JSON.parse(s) : [...DEFAULT_EVENTS];
      } catch {
        return [...DEFAULT_EVENTS];
      }
    })();
    const filtered = list.filter((item) => item.id !== id);
    localStorage.setItem('shubham_events', JSON.stringify(filtered));
    notifyPortfolioUpdate();
    return;
  }

  const client = requireSupabaseClient();
  const { error } = await client.from('events').delete().eq('id', id);
  if (error) throw new Error(`Failed to delete event: ${error.message}`);
}

// SOCIAL LINKS
export async function saveSocialLinks(
  links: Array<{
    id: string;
    platform: SocialLink['platform'];
    url: string | null;
    enabled: boolean;
    display_order: number;
  }>
): Promise<void> {
  if (!isSupabaseConfigured) {
    localStorage.setItem('shubham_social_links', JSON.stringify(links));
    notifyPortfolioUpdate();
    return;
  }

  const client = requireSupabaseClient();

  const results = await Promise.all(
    links.map((item) =>
      client
        .from('social_links')
        .update({
          url: item.url || null,
          enabled: item.enabled,
          display_order: item.display_order,
        })
        .eq('id', item.id)
    )
  );

  const failed = results.find((r) => r.error);
  if (failed?.error) {
    throw new Error(`Failed to save social links: ${failed.error.message}`);
  }
}

// BOOKING INQUIRIES
export async function updateInquiryStatus(
  id: string,
  status: BookingInquiryStatus
): Promise<void> {
  // Update in localStorage
  try {
    const local = JSON.parse(
      localStorage.getItem('shubham_booking_inquiries') || '[]'
    ) as BookingInquiry[];
    const updated = local.map((item) =>
      item.id === id ? { ...item, status } : item
    );
    localStorage.setItem('shubham_booking_inquiries', JSON.stringify(updated));
    notifyPortfolioUpdate();
  } catch (e) {
    console.warn('Local storage update warning:', e);
  }

  if (isSupabaseConfigured) {
    const client = requireSupabaseClient();
    const { error } = await client
      .from('booking_inquiries')
      .update({ status })
      .eq('id', id);
    if (error) throw new Error(`Failed to update inquiry: ${error.message}`);
  }
}

export async function deleteInquiry(id: string): Promise<void> {
  // Delete from localStorage
  try {
    const local = JSON.parse(
      localStorage.getItem('shubham_booking_inquiries') || '[]'
    ) as BookingInquiry[];
    const filtered = local.filter((item) => item.id !== id);
    localStorage.setItem('shubham_booking_inquiries', JSON.stringify(filtered));
    notifyPortfolioUpdate();
  } catch (e) {
    console.warn('Local storage delete warning:', e);
  }

  if (isSupabaseConfigured) {
    const client = requireSupabaseClient();
    const { error } = await client.from('booking_inquiries').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete inquiry: ${error.message}`);
  }
}

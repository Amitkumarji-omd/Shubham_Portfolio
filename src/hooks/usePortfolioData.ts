import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured } from '../lib/supabase';
import { fetchPublicPortfolio } from '../services/portfolioService';
import type { PortfolioBundle } from '../types/portfolio';
import {
  DEFAULT_ACHIEVEMENTS,
  DEFAULT_EVENTS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SOCIAL_LINKS,
  DEFAULT_VIDEOS,
} from '../data/defaultPortfolioData';

interface UsePortfolioDataState {
  data: PortfolioBundle | null;
  loading: boolean;
  error: string | null;
  isConfigured: boolean;
  refetch: () => Promise<void>;
}

export function usePortfolioData(): UsePortfolioDataState {
  const [data, setData] = useState<PortfolioBundle | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);

  const loadPortfolio = useCallback(async () => {
    if (!isSupabaseConfigured) {
      const localSettings = (() => {
        try {
          const s = localStorage.getItem('shubham_site_settings');
          return s ? { ...DEFAULT_SITE_SETTINGS, ...JSON.parse(s) } : DEFAULT_SITE_SETTINGS;
        } catch {
          return DEFAULT_SITE_SETTINGS;
        }
      })();
      const localAchievements = (() => {
        try {
          const s = localStorage.getItem('shubham_achievements');
          return s ? JSON.parse(s) : DEFAULT_ACHIEVEMENTS;
        } catch {
          return DEFAULT_ACHIEVEMENTS;
        }
      })();
      const localVideos = (() => {
        try {
          const s = localStorage.getItem('shubham_videos');
          return s ? JSON.parse(s) : DEFAULT_VIDEOS;
        } catch {
          return DEFAULT_VIDEOS;
        }
      })();
      const localEvents = (() => {
        try {
          const s = localStorage.getItem('shubham_events');
          return s ? JSON.parse(s) : DEFAULT_EVENTS;
        } catch {
          return DEFAULT_EVENTS;
        }
      })();
      const localSocialLinks = (() => {
        try {
          const s = localStorage.getItem('shubham_social_links');
          return s ? JSON.parse(s) : DEFAULT_SOCIAL_LINKS;
        } catch {
          return DEFAULT_SOCIAL_LINKS;
        }
      })();

      setData({
        settings: localSettings,
        achievements: localAchievements,
        videos: localVideos,
        events: localEvents,
        socialLinks: localSocialLinks,
      });
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const bundle = await fetchPublicPortfolio();
      if (!bundle.settings) {
        // Fallback to defaults if site_settings has not been seeded in Supabase yet
        setData({
          ...bundle,
          settings: DEFAULT_SITE_SETTINGS,
          achievements: bundle.achievements.length > 0 ? bundle.achievements : DEFAULT_ACHIEVEMENTS,
          videos: bundle.videos.length > 0 ? bundle.videos : DEFAULT_VIDEOS,
          socialLinks: bundle.socialLinks.length > 0 ? bundle.socialLinks : DEFAULT_SOCIAL_LINKS,
        });
      } else {
        setData(bundle);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while loading the portfolio.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPortfolio();

    const handleSync = () => {
      void loadPortfolio();
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void loadPortfolio();
      }
    };

    window.addEventListener('storage', handleSync);
    window.addEventListener('focus', handleSync);
    window.addEventListener('portfolio-updated', handleSync);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('focus', handleSync);
      window.removeEventListener('portfolio-updated', handleSync);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [loadPortfolio]);

  return {
    data,
    loading,
    error,
    isConfigured: isSupabaseConfigured,
    refetch: loadPortfolio,
  };
}

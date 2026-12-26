import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { AdminLayout } from '../layouts/AdminLayout';
import type { AdminTabId } from '../components/admin/AdminSidebar';
import { DashboardOverview } from '../components/admin/DashboardOverview';
import { HomepageEditor } from '../components/admin/editors/HomepageEditor';
import { AboutEditor } from '../components/admin/editors/AboutEditor';
import { EducationEditor } from '../components/admin/editors/EducationEditor';
import { AchievementsManager } from '../components/admin/editors/AchievementsManager';
import { VideosManager } from '../components/admin/editors/VideosManager';
import { EventsManager } from '../components/admin/editors/EventsManager';
import { SocialMediaEditor } from '../components/admin/editors/SocialMediaEditor';
import { ContactEditor } from '../components/admin/editors/ContactEditor';
import { WebsiteSettingsEditor } from '../components/admin/editors/WebsiteSettingsEditor';
import {
  fetchAdminPortfolio,
  type AdminPortfolioData,
} from '../services/adminService';
import { Button } from '../components/common/Button';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { ownerProfile, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [data, setData] = useState<AdminPortfolioData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
    }
    setError(null);
    try {
      const result = await fetchAdminPortfolio();
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load dashboard data from Supabase.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData(false);
  }, [loadData]);

  const handleSaved = useCallback(async () => {
    await loadData(true);
  }, [loadData]);

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const renderMissingSettingsNotice = () => (
    <div className="rounded-3xl border border-amber-500/40 bg-surface p-6 text-sm text-amber-200">
      No row found in <code>site_settings</code>. Run{' '}
      <code>supabase/migrations/004_seed_initial_data.sql</code> in Supabase SQL
      Editor first to initialize portfolio settings.
    </div>
  );

  const renderTabContent = (portfolio: AdminPortfolioData) => {
    switch (activeTab) {
      case 'overview':
        return (
          <DashboardOverview data={portfolio} onNavigate={setActiveTab} />
        );
      case 'homepage':
        return portfolio.settings ? (
          <HomepageEditor settings={portfolio.settings} onSaved={handleSaved} />
        ) : (
          renderMissingSettingsNotice()
        );
      case 'about':
        return portfolio.settings ? (
          <AboutEditor settings={portfolio.settings} onSaved={handleSaved} />
        ) : (
          renderMissingSettingsNotice()
        );
      case 'education':
        return <EducationEditor />;
      case 'achievements':
        return (
          <AchievementsManager
            achievements={portfolio.achievements}
            onSaved={handleSaved}
          />
        );
      case 'videos':
        return (
          <VideosManager videos={portfolio.videos} onSaved={handleSaved} />
        );
      case 'events':
        return (
          <EventsManager events={portfolio.events} onSaved={handleSaved} />
        );
      case 'social':
        return (
          <SocialMediaEditor
            socialLinks={portfolio.socialLinks}
            onSaved={handleSaved}
          />
        );
      case 'contact':
        return portfolio.settings ? (
          <ContactEditor
            settings={portfolio.settings}
            inquiries={portfolio.inquiries}
            onSaved={handleSaved}
          />
        ) : (
          renderMissingSettingsNotice()
        );
      case 'settings':
        return portfolio.settings ? (
          <WebsiteSettingsEditor
            settings={portfolio.settings}
            onSaved={handleSaved}
          />
        ) : (
          renderMissingSettingsNotice()
        );
    }
  };

  return (
    <AdminLayout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onLogout={() => void handleLogout()}
      ownerName={ownerProfile?.full_name || 'Shubham Pratap Verma'}
    >
      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-2xl border border-borderSubtle bg-surface"
              />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-3xl border border-borderSubtle bg-surface" />
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-red-500/40 bg-surface p-6 text-center sm:p-8">
          <AlertTriangle
            className="mx-auto h-8 w-8 text-red-400"
            aria-hidden="true"
          />
          <h2 className="mt-3 font-display text-xl font-bold text-ivory">
            Unable to Load Dashboard Data
          </h2>
          <p className="mt-2 text-sm text-muted">{error}</p>
          <div className="mt-5 flex justify-center">
            <Button type="button" onClick={() => void loadData(false)}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </Button>
          </div>
        </div>
      ) : data ? (
        renderTabContent(data)
      ) : null}
    </AdminLayout>
  );
}

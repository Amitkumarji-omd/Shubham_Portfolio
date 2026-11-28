import {
  Award,
  CalendarDays,
  CheckCircle2,
  Globe,
  Inbox,
  Video,
  XCircle,
} from 'lucide-react';
import type { AdminPortfolioData } from '../../services/adminService';
import type { AdminTabId } from './AdminSidebar';
import { isSafeExternalUrl } from '../../utils/url';

interface DashboardOverviewProps {
  data: AdminPortfolioData;
  onNavigate: (tab: AdminTabId) => void;
}

export function DashboardOverview({
  data,
  onNavigate,
}: DashboardOverviewProps) {
  const todayIso = new Date().toISOString().slice(0, 10);

  const totalVideos = data.videos.length;
  const publishedVideos = data.videos.filter((v) => v.published).length;

  const totalAchievements = data.achievements.length;
  const publishedAchievements = data.achievements.filter((a) => a.published).length;

  const upcomingEvents = data.events.filter(
    (e) => e.published && e.event_date >= todayIso
  ).length;

  const enabledSocials = data.socialLinks.filter(
    (s) => s.enabled && isSafeExternalUrl(s.url)
  ).length;

  const sectionStatus = [
    {
      label: 'Homepage & Hero',
      published: Boolean(data.settings?.published && data.settings.hero_heading),
      tab: 'homepage' as AdminTabId,
    },
    {
      label: 'About & Biography',
      published: Boolean(data.settings?.published && data.settings.about_text),
      tab: 'about' as AdminTabId,
    },
    {
      label: 'Comedy Videos',
      published: publishedVideos > 0,
      tab: 'videos' as AdminTabId,
    },
    {
      label: 'Stage Experience',
      published: publishedAchievements > 0,
      tab: 'achievements' as AdminTabId,
    },
    {
      label: 'Live Shows',
      published: upcomingEvents > 0,
      tab: 'events' as AdminTabId,
    },
    {
      label: 'Social Channels',
      published: enabledSocials > 0,
      tab: 'social' as AdminTabId,
    },
  ];

  const publishedSectionCount = sectionStatus.filter((s) => s.published).length;
  const newInquiriesCount = data.inquiries.filter((i) => i.status === 'new').length;

  const statCards = [
    {
      label: 'Total Videos',
      value: totalVideos,
      detail: `${publishedVideos} published`,
      icon: Video,
      tab: 'videos' as AdminTabId,
    },
    {
      label: 'Total Achievements',
      value: totalAchievements,
      detail: `${publishedAchievements} published`,
      icon: Award,
      tab: 'achievements' as AdminTabId,
    },
    {
      label: 'Upcoming Events',
      value: upcomingEvents,
      detail: `${data.events.length} total saved`,
      icon: CalendarDays,
      tab: 'events' as AdminTabId,
    },
    {
      label: 'Published Sections',
      value: `${publishedSectionCount}/${sectionStatus.length}`,
      detail: 'Live on public portfolio',
      icon: Globe,
      tab: 'settings' as AdminTabId,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Real database metric cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className="rounded-2xl border border-borderSubtle bg-surface p-5 text-left transition hover:border-accent/60"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {card.label}
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-ivory">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-muted">{card.detail}</p>
            </button>
          );
        })}
      </div>

      {/* Live Section Status */}
      <div className="rounded-3xl border border-borderSubtle bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-ivory">
              Published Portfolio Sections
            </h2>
            <p className="text-xs text-muted sm:text-sm">
              Live status calculated directly from your Supabase tables.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-borderSubtle bg-charcoal px-3 py-1 text-xs text-ivory">
            <Inbox className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>{newInquiriesCount} New Booking Inquiries</span>
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sectionStatus.map((section) => (
            <button
              key={section.label}
              type="button"
              onClick={() => onNavigate(section.tab)}
              className="flex min-h-[56px] items-center justify-between rounded-2xl border border-borderSubtle bg-charcoal px-4 py-3 text-left transition hover:border-accent/50"
            >
              <span className="text-sm font-medium text-ivory">
                {section.label}
              </span>
              {section.published ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Live
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  Empty / Draft
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

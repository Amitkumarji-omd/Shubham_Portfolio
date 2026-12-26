import { Link } from 'react-router-dom';
import {
  Award,
  CalendarDays,
  ExternalLink,
  Globe,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Mail,
  Mic2,
  Share2,
  UserRound,
  Video,
  X,
} from 'lucide-react';
import type { ComponentType } from 'react';

export type AdminTabId =
  | 'overview'
  | 'homepage'
  | 'about'
  | 'education'
  | 'achievements'
  | 'videos'
  | 'events'
  | 'social'
  | 'contact'
  | 'settings';

export interface AdminNavItem {
  id: AdminTabId;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'homepage', label: 'Homepage', icon: Home },
  { id: 'about', label: 'About', icon: UserRound },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'achievements', label: 'Achievements', icon: Award },
  { id: 'videos', label: 'Videos', icon: Video },
  { id: 'events', label: 'Events', icon: CalendarDays },
  { id: 'social', label: 'Social Media', icon: Share2 },
  { id: 'contact', label: 'Contact Settings', icon: Mail },
  { id: 'settings', label: 'Website Settings', icon: Globe },
];

interface AdminSidebarProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  onLogout: () => void;
  ownerName: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AdminSidebar({
  activeTab,
  onSelectTab,
  onLogout,
  ownerName,
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const handleSelect = (tab: AdminTabId) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-surface p-4">
      <div>
        <div className="flex items-center justify-between border-b border-borderSubtle pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15 text-accent">
              <Mic2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-ivory">
                {ownerName}
              </p>
              <p className="text-[11px] uppercase tracking-[0.16em] text-accent">
                Owner Studio
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation sidebar"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-borderSubtle text-muted hover:text-ivory lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Admin sections" className="mt-4 space-y-1">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                  isActive
                    ? 'bg-accent text-charcoal shadow-spotlight font-semibold'
                    : 'text-muted hover:bg-charcoal hover:text-ivory'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-borderSubtle pt-4">
        <Link
          to="/"
          className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-borderSubtle bg-charcoal px-3.5 py-2.5 text-sm font-medium text-ivory transition hover:border-accent"
        >
          <span>View Public Site</span>
          <ExternalLink className="h-4 w-4 text-muted" aria-hidden="true" />
        </Link>

        <button
          type="button"
          onClick={onLogout}
          className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-red-300 transition hover:bg-red-500/10"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-borderSubtle lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {navContent}
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-borderSubtle bg-surface">
            {navContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}

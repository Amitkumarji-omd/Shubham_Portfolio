import { useState, type ReactNode } from 'react';
import { Menu } from 'lucide-react';
import {
  ADMIN_NAV_ITEMS,
  AdminSidebar,
  type AdminTabId,
} from '../components/admin/AdminSidebar';

interface AdminLayoutProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  onLogout: () => void;
  ownerName: string;
  children: ReactNode;
}

export function AdminLayout({
  activeTab,
  onSelectTab,
  onLogout,
  ownerName,
  children,
}: AdminLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeTitle =
    ADMIN_NAV_ITEMS.find((item) => item.id === activeTab)?.label ??
    'Dashboard Overview';

  return (
    <div className="flex min-h-screen bg-charcoal text-ivory">
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        onLogout={onLogout}
        ownerName={ownerName}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile sticky top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-borderSubtle bg-charcoal/95 px-4 py-3 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin navigation"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-borderSubtle bg-surface text-ivory transition hover:border-accent lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                Portfolio CMS
              </p>
              <h1 className="font-display text-lg font-bold text-ivory sm:text-xl">
                {activeTitle}
              </h1>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

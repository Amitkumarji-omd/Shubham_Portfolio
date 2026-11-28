import type { ReactNode } from 'react';
import { Navbar } from '../components/public/Navbar';
import { Footer } from '../components/public/Footer';

interface PublicLayoutProps {
  siteTitle: string;
  tagline?: string;
  footerText: string;
  activeSection: string;
  onSectionClick?: (sectionId: string) => void;
  children: ReactNode;
}

export function PublicLayout({
  siteTitle,
  tagline,
  footerText,
  activeSection,
  onSectionClick,
  children,
}: PublicLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-charcoal text-ivory">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-charcoal"
      >
        Skip to main content
      </a>
      <Navbar
        siteTitle={siteTitle}
        tagline={tagline}
        activeSection={activeSection}
        onSectionClick={onSectionClick}
      />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer siteTitle={siteTitle} footerText={footerText} tagline={tagline} />
    </div>
  );
}

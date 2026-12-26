import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, Menu, Mic2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const PUBLIC_NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'education', label: 'Education', href: '#education' },
  { id: 'comedy', label: 'Comedy', href: '#comedy' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'shows', label: 'Shows', href: '#shows' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

interface NavbarProps {
  siteTitle: string;
  tagline?: string;
  activeSection: string;
  onSectionClick?: (sectionId: string) => void;
}

export function Navbar({ siteTitle, tagline, activeSection, onSectionClick }: NavbarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [optimisticActive, setOptimisticActive] = useState<string | null>(null);

  const currentActive = optimisticActive ?? activeSection;

  useEffect(() => {
    // Sync with external active section when it changes from scroll
    setOptimisticActive(null);
  }, [activeSection]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    if (href.startsWith('/')) {
      setOptimisticActive('education');
      navigate(href);
      return;
    }

    const targetId = href.replace('#', '');
    setOptimisticActive(targetId);
    if (onSectionClick) {
      onSectionClick(targetId);
    }

    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        if (targetId === 'home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        const element = document.getElementById(targetId);
        if (element) {
          const offsetPosition = element.getBoundingClientRect().top + window.pageYOffset - 70;
          window.scrollTo({ top: Math.max(0, offsetPosition), behavior: 'smooth' });
        }
      }, 100);
      return;
    }

    if (targetId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const element = document.getElementById(targetId);
    if (element) {
      const headerOffset = 70;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: Math.max(0, offsetPosition),
        behavior: 'smooth',
      });
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-borderSubtle/90 bg-charcoal/95 py-2.5 backdrop-blur-xl shadow-lg shadow-black/40'
          : 'border-b border-borderSubtle/50 bg-charcoal/80 py-3.5 backdrop-blur-md'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        {/* Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('#home');
          }}
          className="group inline-flex min-h-[44px] items-center gap-3 text-ivory"
        >
          <span className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-borderSubtle bg-gradient-to-br from-surface to-charcoal text-accent shadow-inner transition-all duration-300 group-hover:border-accent group-hover:scale-105 group-hover:shadow-[0_0_15px_rgba(255,90,31,0.35)]">
            <Mic2 className="h-5 w-5" aria-hidden="true" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-accent ring-2 ring-charcoal" />
          </span>
          <div className="flex flex-col">
            <span className="font-display text-base font-extrabold tracking-tight sm:text-lg">
              {siteTitle}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent/90">
              {tagline || 'Stand-Up Comedian'}
            </span>
          </div>
        </a>

        {/* Desktop Links (Pill Bar) */}
        <div className="hidden items-center rounded-full border border-borderSubtle/80 bg-surface/80 p-1 backdrop-blur-md md:flex">
          {PUBLIC_NAV_ITEMS.map((item) => {
            const isActive = currentActive === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className={`relative inline-flex min-h-[38px] items-center rounded-full px-4 py-1.5 text-xs font-bold tracking-wide transition-all duration-200 ${
                  isActive
                    ? 'bg-accent text-charcoal shadow-[0_0_15px_rgba(255,90,31,0.5)] scale-105'
                    : 'text-muted hover:text-ivory hover:bg-white/5'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-borderSubtle bg-surface/90 text-ivory transition-all hover:border-accent hover:text-accent md:hidden active:scale-95"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 top-0 z-40 bg-black/80 backdrop-blur-md md:hidden"
            />
            <motion.div
              id="mobile-nav-drawer"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              style={{ backgroundColor: '#141414' }}
              className="absolute left-0 right-0 top-full z-50 border-b border-borderSubtle bg-[#141414] shadow-[0_20px_40px_rgba(0,0,0,0.9)] md:hidden"
            >
              <div className="mx-auto max-w-6xl space-y-2 px-4 py-4">
                {PUBLIC_NAV_ITEMS.map((item) => {
                  const isActive = currentActive === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.href)}
                      className={`flex min-h-[48px] w-full cursor-pointer items-center justify-between rounded-xl px-4 text-left text-sm font-semibold transition-all active:scale-[0.98] ${
                        isActive
                          ? 'border border-accent bg-accent/20 text-accent shadow-[0_0_15px_rgba(255,90,31,0.25)] font-bold'
                          : 'border border-white/5 bg-[#1C1C1C] text-ivory/90 hover:border-borderSubtle hover:bg-[#252525]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronRight
                        className={`h-4 w-4 transition-transform ${
                          isActive ? 'text-accent translate-x-1' : 'text-muted'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

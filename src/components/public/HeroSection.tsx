import { Flame, MapPin, Mic2, Play, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import type { SiteSettings } from '../../types/portfolio';
import { isSafeNavigationHref } from '../../utils/url';
import { AnchorButton } from '../common/Button';

interface HeroSectionProps {
  settings: SiteSettings;
}

export function HeroSection({ settings }: HeroSectionProps) {
  const primaryHref = isSafeNavigationHref(settings.hero_cta_primary_link);

  const scrollToTarget = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const target = document.getElementById(href.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <section
      id="home"
      className="scroll-mt-24 relative overflow-hidden border-b border-borderSubtle bg-stage-spotlight pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20"
    >
      <div className="bg-club-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="bg-stage-ambient pointer-events-none absolute inset-0 opacity-60" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-8 lg:gap-10">
          {/* Main Narrative */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="md:col-span-7"
          >
            {/* Live Status Pill */}
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-surface/90 px-3 py-1 shadow-sm backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              <span className="text-[11px] font-bold tracking-wider text-ivory/90 uppercase">
                {settings.seo_title || `${settings.site_title} · Stand-Up Comedian`}
              </span>
            </div>

            {/* Headline */}
            <h1 className="font-display text-2xl font-black leading-[1.08] tracking-tight text-ivory sm:text-4xl lg:text-[2.85rem]">
              {settings.hero_heading.includes('A Thousand Punchlines') ? (
                <>
                  {settings.hero_heading.split('A Thousand Punchlines')[0]}
                  <span className="bg-gradient-to-r from-accent via-[#FF7A45] to-[#FFA87A] bg-clip-text text-transparent">
                    A Thousand Punchlines
                  </span>
                  {settings.hero_heading.split('A Thousand Punchlines')[1]}
                </>
              ) : (
                settings.hero_heading
              )}
            </h1>

            {/* Subtitle */}
            <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-muted sm:text-base sm:leading-7">
              {settings.hero_subtitle}
            </p>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <AnchorButton
                href={primaryHref}
                onClick={(e) => scrollToTarget(e, primaryHref)}
                variant="primary"
                className="w-full justify-center sm:w-auto"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{settings.hero_cta_primary_text}</span>
              </AnchorButton>
            </div>

            {/* Experience Snapshot Bar */}
            <div className="mt-8 grid grid-cols-3 gap-2.5 border-t border-borderSubtle/70 pt-6 sm:gap-4">
              <div className="rounded-xl border border-borderSubtle/60 bg-surface/50 p-2.5 backdrop-blur-sm sm:p-3">
                <div className="flex items-center gap-1.5 text-accent">
                  <Flame className="h-3.5 w-3.5" />
                  <span className="font-display text-xl font-black sm:text-2xl">
                    30+
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] font-medium leading-tight text-muted sm:text-xs">
                  Open Mic Sets
                </p>
              </div>

              <div className="rounded-xl border border-borderSubtle/60 bg-surface/50 p-2.5 backdrop-blur-sm sm:p-3">
                <div className="flex items-center gap-1.5 text-ivory">
                  <Mic2 className="h-3.5 w-3.5 text-accent" />
                  <span className="font-display text-xl font-black sm:text-2xl">
                    2–3
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] font-medium leading-tight text-muted sm:text-xs">
                  Mics / Week
                </p>
              </div>

              <div className="rounded-xl border border-borderSubtle/60 bg-surface/50 p-2.5 backdrop-blur-sm sm:p-3">
                <div className="flex items-center gap-1 text-accent">
                  <MapPin className="h-3 w-3" />
                  <span className="font-display text-[11px] font-bold uppercase tracking-wider text-ivory sm:text-xs">
                    Habitat &amp; Laugh Store
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] font-medium leading-tight text-muted sm:text-xs">
                  Live Stages
                </p>
              </div>
            </div>
          </motion.div>

          {/* Portrait Poster Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="md:col-span-5"
          >
            <div className="relative mx-auto max-w-[320px] sm:max-w-[340px] md:max-w-none">
              <div className="relative overflow-hidden rounded-2xl border border-accent/30 bg-surface/90 p-1.5 shadow-[0_0_35px_rgba(255,90,31,0.18)] backdrop-blur-md">
                <div className="relative overflow-hidden rounded-[14px] bg-charcoal">
                  {settings.hero_image ? (
                    <div className="relative aspect-[4/5] w-full overflow-hidden">
                      <img
                        src={settings.hero_image}
                        alt={`${settings.site_title} performing stand-up comedy`}
                        className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-105"
                        decoding="async"
                      />
                      
                      {/* Subtle ambient shading */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/95 via-transparent to-charcoal/50"
                      />

                      {/* Top Floating Badges */}
                      <div className="absolute inset-x-3 top-3 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                        <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-charcoal/80 px-2.5 py-1 text-accent backdrop-blur-md">
                          <Sparkles className="h-3 w-3" />
                          <span>Artist Profile</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-charcoal/80 px-2.5 py-1 text-emerald-400 backdrop-blur-md">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          <span>Available</span>
                        </span>
                      </div>

                      {/* Bottom Frosted Glass Card with Info */}
                      <div className="absolute inset-x-2.5 bottom-2.5 rounded-xl border border-white/10 bg-charcoal/90 p-3 backdrop-blur-md shadow-lg">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-accent/40 bg-accent/10 text-accent">
                            <Mic2 className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="truncate font-display text-sm font-bold text-ivory">
                              {settings.site_title}
                            </h3>
                            <p className="truncate text-[11px] font-medium text-muted">
                              {settings.about_intro || 'Stand-Up Comedian · Content Creator'}
                            </p>
                          </div>
                        </div>

                        <div className="mt-2 flex items-center justify-between border-t border-borderSubtle/60 pt-2 text-[10px]">
                          <span className="font-semibold text-accent">
                            The Habitat &amp; Laugh Store
                          </span>
                          <span className="text-ivory/70">
                            30+ Open Mics
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-between bg-gradient-to-b from-[#241F1C] via-[#1A1816] to-[#121212] p-6 text-center sm:aspect-[4/5] sm:max-h-[340px]">
                      <div className="flex w-full items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                        <span className="inline-flex items-center gap-1 text-accent">
                          <Sparkles className="h-3 w-3" />
                          <span>Artist Profile</span>
                        </span>
                        <span className="rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 text-accent">
                          Available
                        </span>
                      </div>

                      <div className="my-auto flex flex-col items-center py-2">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-accent/50 bg-gradient-to-b from-surface to-charcoal text-accent shadow-[0_0_25px_rgba(255,90,31,0.25)]">
                          <Mic2 className="h-8 w-8" aria-hidden="true" />
                        </div>

                        <h2 className="mt-4 font-display text-xl font-bold tracking-tight text-ivory">
                          {settings.site_title}
                        </h2>

                        <p className="mt-1 max-w-[200px] text-[11px] text-muted">
                          {settings.about_intro || 'Stand-Up Comedian · Content Creator'}
                        </p>
                      </div>

                      <div className="w-full rounded-xl border border-borderSubtle/80 bg-surface/80 p-2.5 text-left backdrop-blur-md">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold uppercase tracking-wider text-accent">
                            Open for Bookings
                          </span>
                          <span className="text-muted">
                            Clubs &middot; College &middot; Corporate
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

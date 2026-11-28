import { GraduationCap, MapPin, Mic2, Sparkles, TrendingUp, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import type { SiteSettings } from '../../types/portfolio';
import { SectionHeading } from '../common/SectionHeading';

interface AboutSectionProps {
  settings: SiteSettings;
}

export function AboutSection({ settings }: AboutSectionProps) {
  const paragraphs = settings.about_text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section
      id="about"
      className="scroll-mt-16 border-b border-borderSubtle bg-gradient-to-b from-charcoal via-surface/30 to-charcoal py-10 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="The Story & Voice"
          title="Turning Everyday Chaos Into Laughter"
          subtitle={settings.about_intro}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
          {/* Left Column: Compact Portrait Card + Key Badges */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-4"
          >
            <div className="overflow-hidden rounded-2xl border border-borderSubtle bg-surface shadow-xl">
              {settings.profile_image ? (
                <div className="relative overflow-hidden">
                  <img
                    src={settings.profile_image}
                    alt={`${settings.site_title} portrait`}
                    className="aspect-[3/4] w-full max-h-[360px] object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                    decoding="async"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-surface via-surface/40 to-transparent"
                  />
                </div>
              ) : (
                <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center bg-gradient-to-br from-[#241F1C] via-surface to-charcoal p-6 text-center sm:aspect-[3/4] sm:max-h-[300px]">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-accent/40 bg-charcoal text-accent shadow-[0_0_20px_rgba(255,90,31,0.25)]">
                    <Mic2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-ivory">
                    {settings.site_title}
                  </h3>
                  <p className="mt-1 text-[11px] text-muted">
                    Stand-Up Comedian &middot; Content Creator
                  </p>
                </div>
              )}

              {/* Fast Facts Matrix */}
              <div className="border-t border-borderSubtle bg-charcoal/90 p-4">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-borderSubtle/60 bg-surface/60 p-2.5">
                    <div className="flex items-center gap-1.5 text-accent">
                      <GraduationCap className="h-3.5 w-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                        Education
                      </span>
                    </div>
                    <p className="mt-0.5 font-display text-xs font-bold text-ivory">
                      B.Com Graduate
                    </p>
                  </div>

                  <div className="rounded-xl border border-borderSubtle/60 bg-surface/60 p-2.5">
                    <div className="flex items-center gap-1.5 text-accent">
                      <TrendingUp className="h-3.5 w-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                        Frequency
                      </span>
                    </div>
                    <p className="mt-0.5 font-display text-xs font-bold text-ivory">
                      2–3 Mics / Wk
                    </p>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-borderSubtle/40 bg-surface/40 px-3 py-2 text-[11px] text-muted">
                  <MapPin className="h-3 w-3 shrink-0 text-accent" />
                  <span>The Habitat &middot; The Laugh Store &middot; Open Mics</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Streamlined Biography & Style in One Unified Block */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="flex flex-col gap-4 lg:col-span-8"
          >
            {/* Biography Card */}
            <div className="rounded-2xl border border-borderSubtle bg-surface/90 p-5 backdrop-blur-md sm:p-6">
              <div className="space-y-3 text-xs leading-relaxed text-ivory/90 sm:text-sm sm:leading-7">
                {paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Quick Insights Row */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-borderSubtle bg-surface/80 p-3.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-accent">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Comedy Style</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {settings.comedy_style}
                </p>
              </div>

              <div className="rounded-xl border border-borderSubtle bg-surface/80 p-3.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-accent">
                  <Users className="h-3.5 w-3.5" />
                  <span>Stage Mileage</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  30+ open mics completed, connecting with comedians, and writing fresh observations every week.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

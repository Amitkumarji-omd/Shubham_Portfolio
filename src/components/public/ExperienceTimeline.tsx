import { CheckCircle2, Flame, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Achievement } from '../../types/portfolio';
import { SectionHeading } from '../common/SectionHeading';

interface ExperienceTimelineProps {
  achievements: Achievement[];
}

export function ExperienceTimeline({ achievements }: ExperienceTimelineProps) {
  const published = [...achievements]
    .filter((item) => item.published)
    .sort((a, b) => a.display_order - b.display_order);

  return (
    <section
      id="experience"
      className="scroll-mt-16 border-b border-borderSubtle bg-charcoal py-10 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Stage Experience &amp; Venues"
          title="Places I've Made People Laugh"
          subtitle="Honest stage mileage: from underground open mic rooms to premier comedy clubs like The Habitat and The Laugh Store."
        />

        {/* Milestone Cards Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {published.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className="group relative overflow-hidden rounded-2xl border border-borderSubtle bg-surface/80 p-4 transition-all duration-300 hover:border-accent/60 hover:shadow-[0_0_20px_rgba(255,90,31,0.12)] sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-accent">
                  <Flame className="h-3 w-3" />
                  <span>Stage Milestone 0{idx + 1}</span>
                </span>

                {item.achievement_date ? (
                  <span className="rounded-full border border-borderSubtle bg-charcoal px-2.5 py-0.5 text-[11px] font-medium text-muted">
                    {item.achievement_date}
                  </span>
                ) : null}
              </div>

              <h3 className="mt-2.5 font-display text-base font-bold text-ivory group-hover:text-accent sm:text-lg">
                {item.title}
              </h3>

              {item.venue ? (
                <div className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  <span>{item.venue}</span>
                </div>
              ) : null}

              {item.image_url ? (
                <div className="mt-3 overflow-hidden rounded-xl border border-borderSubtle bg-charcoal">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ) : null}

              <p className="mt-2.5 text-xs leading-relaxed text-muted sm:text-sm">
                {item.description}
              </p>

              <div className="mt-3 flex items-center gap-1.5 border-t border-borderSubtle/60 pt-2.5 text-[11px] font-medium text-ivory/75">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Verified Stage Experience</span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

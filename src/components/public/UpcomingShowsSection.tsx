import { Calendar, Clock, ExternalLink, MapPin, Sparkles, Ticket } from 'lucide-react';
import { motion } from 'framer-motion';
import type { EventItem } from '../../types/portfolio';
import { formatDisplayDate, isSafeExternalUrl } from '../../utils/url';
import { SectionHeading } from '../common/SectionHeading';

interface UpcomingShowsSectionProps {
  events: EventItem[];
}

export function UpcomingShowsSection({ events }: UpcomingShowsSectionProps) {
  const todayIso = new Date().toISOString().slice(0, 10);

  const upcomingEvents = [...events]
    .filter((evt) => evt.published && evt.event_date >= todayIso)
    .sort((a, b) => a.event_date.localeCompare(b.event_date));

  return (
    <section
      id="shows"
      className="scroll-mt-16 border-b border-borderSubtle bg-gradient-to-b from-charcoal via-surface/40 to-charcoal py-10 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Stage Dates &amp; Lineups"
          title="Catch Me Live"
          subtitle="Catch Shubham in person at upcoming open mics, club trial sets, and festival lineups."
        />

        {upcomingEvents.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35 }}
            className="rounded-2xl border border-dashed border-borderSubtle bg-surface/60 p-6 text-center sm:p-8"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-accent/40 bg-charcoal text-accent">
              <Calendar className="h-5 w-5" aria-hidden="true" />
            </div>

            <h3 className="mt-3 font-display text-base font-bold text-ivory sm:text-lg">
              No upcoming shows right now. Stay tuned for the next laugh.
            </h3>

            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-muted sm:text-sm">
              Dates are updated as upcoming open mics and club lineups are announced. Want to invite Shubham to perform at your college fest or corporate event?
            </p>

            <div className="mt-5 flex justify-center">
              <a
                href="#contact"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-accent/50 bg-gradient-to-r from-accent to-[#FF7A45] px-5 py-2 text-xs font-bold uppercase tracking-wider text-charcoal shadow-sm transition hover:opacity-95"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Request a Show / Book Shubham</span>
              </a>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {upcomingEvents.map((show, idx) => {
              const hasTicket = isSafeExternalUrl(show.ticket_url);

              return (
                <motion.article
                  key={show.id}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  className="flex flex-col gap-4 rounded-2xl border border-borderSubtle bg-surface p-4 transition hover:border-accent/60 sm:p-5 md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-4">
                    <div className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-accent/30 bg-accent/10 px-3 py-1.5 text-accent">
                      <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="font-display text-xs font-bold">
                        {formatDisplayDate(show.event_date)}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-base font-bold text-ivory">
                        {show.event_name}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-accent" />
                          {show.venue}, {show.city}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-accent" />
                          {show.event_time}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {hasTicket ? (
                      <a
                        href={show.ticket_url!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-charcoal shadow-sm transition hover:bg-[#ff703d] md:w-auto"
                      >
                        <Ticket className="h-3.5 w-3.5" />
                        <span>Get Tickets</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="inline-flex min-h-[36px] items-center rounded-full border border-borderSubtle bg-charcoal px-3.5 py-1.5 text-xs font-medium text-muted">
                        Walk-in / Lineup
                      </span>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

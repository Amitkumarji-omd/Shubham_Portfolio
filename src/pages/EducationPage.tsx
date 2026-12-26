import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  BrainCircuit,
  Compass,
  ExternalLink,
  GraduationCap,
  Lightbulb,
  Play,
  Presentation,
  School,
  Sparkles,
  Users,
} from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { SectionHeading } from '../components/common/SectionHeading';
import { AnchorButton } from '../components/common/Button';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { fetchEducationSettings } from '../services/educationService';
import { DEFAULT_EDUCATION_SETTINGS, DEFAULT_SITE_SETTINGS } from '../data/defaultPortfolioData';
import type { EducationSettings } from '../types/portfolio';
import { getYouTubeEmbedUrl } from '../utils/youtube';
import { isSafeExternalUrl } from '../utils/url';

const INTEREST_ICONS = [BookOpen, BrainCircuit, Lightbulb];

export function EducationPage({ embedded = false }: { embedded?: boolean } = {}) {
  const { data: portfolioData } = usePortfolioData();
  const [edu, setEdu] = useState<EducationSettings>(DEFAULT_EDUCATION_SETTINGS);

  const loadEducation = useCallback(async () => {
    const result = await fetchEducationSettings();
    setEdu(result);
  }, []);

  useEffect(() => {
    void loadEducation();

    const handleSync = () => {
      void loadEducation();
    };

    window.addEventListener('education-updated', handleSync);
    window.addEventListener('storage', handleSync);
    window.addEventListener('focus', handleSync);

    return () => {
      window.removeEventListener('education-updated', handleSync);
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('focus', handleSync);
    };
  }, [loadEducation]);

  useEffect(() => {
    if (embedded) return;
    window.scrollTo({ top: 0 });
    document.title = 'Education & Teaching Journey | Shubham Pratap Verma';

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        "Explore Shubham Pratap Verma's educational background, B.Com graduation, teaching experience, demo lecture, and passion for lifelong learning."
      );
    }
  }, [embedded]);

  const siteTitle = portfolioData?.settings?.site_title ?? DEFAULT_SITE_SETTINGS.site_title;
  const footerText = portfolioData?.settings?.footer_text ?? DEFAULT_SITE_SETTINGS.footer_text;
  const tagline = portfolioData?.settings?.about_intro ?? DEFAULT_SITE_SETTINGS.about_intro;

  const embedUrl = getYouTubeEmbedUrl(edu.demo_video_url);
  const safeVideoUrl = isSafeExternalUrl(edu.demo_video_url) ? edu.demo_video_url : 'https://youtu.be/dDowOHO-T44';

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const offset = el.getBoundingClientRect().top + window.pageYOffset - 76;
      window.scrollTo({ top: Math.max(0, offset), behavior: 'smooth' });
    }
  };

  const content = (
    <>
      {/* 1. Hero Section — Meet Shubham as an Educator */}
      <section className="relative overflow-hidden border-b border-borderSubtle bg-stage-spotlight pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20">
        <div className="bg-club-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="bg-stage-ambient pointer-events-none absolute inset-0 opacity-60" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-8 lg:gap-10">
            {/* Left Side */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="md:col-span-7"
            >
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-surface/90 px-3 py-1 shadow-sm backdrop-blur-md">
                <GraduationCap className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span className="text-[11px] font-bold tracking-wider text-ivory/90 uppercase">
                  Education &amp; Teaching Journey
                </span>
              </div>

              <h1 className="font-display text-2xl font-black leading-[1.08] tracking-tight text-ivory sm:text-4xl lg:text-[2.85rem]">
                {edu.hero_heading}
              </h1>

              <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-muted sm:text-base sm:leading-7">
                {edu.hero_subtitle}
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <AnchorButton
                  href="#academic-foundation"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('academic-foundation');
                  }}
                  variant="primary"
                  className="w-full justify-center sm:w-auto"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>Explore My Journey</span>
                </AnchorButton>

                <AnchorButton
                  href="#demo-lecture"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('demo-lecture');
                  }}
                  variant="secondary"
                  className="w-full justify-center sm:w-auto"
                >
                  <Play className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Watch My Demo Class</span>
                </AnchorButton>
              </div>
            </motion.div>

            {/* Right Side: Authentic Teacher Photograph */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="md:col-span-5"
            >
              <div className="relative mx-auto max-w-[340px] md:max-w-none">
                <div className="relative overflow-hidden rounded-2xl border border-accent/30 bg-surface/90 p-1.5 shadow-[0_0_35px_rgba(255,90,31,0.18)] backdrop-blur-md">
                  <div className="relative overflow-hidden rounded-[14px] bg-charcoal">
                    {edu.teacher_image ? (
                      <div className="relative aspect-[4/5] w-full overflow-hidden">
                        <img
                          src={edu.teacher_image}
                          alt="Shubham Pratap Verma teaching in front of a classroom whiteboard"
                          className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-105"
                          decoding="async"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/95 via-transparent to-charcoal/40"
                        />
                        <div className="absolute inset-x-3 top-3 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                          <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-charcoal/80 px-2.5 py-1 text-accent backdrop-blur-md">
                            <Presentation className="h-3 w-3" aria-hidden="true" />
                            <span>Educator Profile</span>
                          </span>
                        </div>
                        <div className="absolute inset-x-2.5 bottom-2.5 rounded-xl border border-white/10 bg-charcoal/90 p-3 backdrop-blur-md shadow-lg">
                          <p className="font-display text-sm font-bold text-ivory">
                            {siteTitle}
                          </p>
                          <p className="text-[11px] font-medium text-muted">
                            {edu.qualification_title} &middot; {edu.total_experience} Teaching
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex aspect-[4/5] flex-col items-center justify-center p-6 text-center">
                        <Presentation className="h-10 w-10 text-accent" aria-hidden="true" />
                        <p className="mt-3 font-display text-sm font-bold text-ivory">
                          {siteTitle}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Educational Background Section */}
      {edu.show_academic_section ? (
        <section
          id="academic-foundation"
          className="scroll-mt-20 border-b border-borderSubtle bg-gradient-to-b from-charcoal via-surface/30 to-charcoal py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Education"
              title="Academic Foundation"
            />

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4 }}
              className="rounded-2xl border border-borderSubtle bg-surface/90 p-6 shadow-xl sm:p-8"
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-accent/40 bg-charcoal text-accent shadow-[0_0_20px_rgba(255,90,31,0.2)]">
                  <GraduationCap className="h-7 w-7" aria-hidden="true" />
                </div>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-display text-xl font-bold text-ivory sm:text-2xl">
                      {edu.qualification_title}
                    </h3>
                    <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                      {edu.qualification_status}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-ivory/90 sm:text-base sm:leading-7">
                    {edu.qualification_description}
                  </p>

                  {(edu.institution_name || edu.graduation_year) ? (
                    <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted">
                      {edu.institution_name ? (
                        <span className="rounded-lg border border-borderSubtle bg-charcoal px-3 py-1.5">
                          Institution: <strong className="text-ivory">{edu.institution_name}</strong>
                        </span>
                      ) : null}
                      {edu.graduation_year ? (
                        <span className="rounded-lg border border-borderSubtle bg-charcoal px-3 py-1.5">
                          Year: <strong className="text-ivory">{edu.graduation_year}</strong>
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      ) : null}

      {/* 3. Teaching Experience Section */}
      {edu.show_teaching_section ? (
        <section
          id="teaching-experience"
          className="scroll-mt-20 border-b border-borderSubtle bg-charcoal py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Classroom &amp; Coaching"
              title={edu.teaching_heading}
              subtitle={edu.teaching_summary}
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <motion.article
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35 }}
                className="rounded-2xl border border-borderSubtle bg-surface/80 p-5 transition-all hover:border-accent/50"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                  <School className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-ivory">
                  School Teaching Experience
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {edu.school_experience_details}
                </p>
              </motion.article>

              <motion.article
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: 0.05 }}
                className="rounded-2xl border border-borderSubtle bg-surface/80 p-5 transition-all hover:border-accent/50"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-ivory">
                  Coaching Centre Teaching Experience
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {edu.coaching_experience_details}
                </p>
              </motion.article>

              <motion.article
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: 0.1 }}
                className="rounded-2xl border border-accent/30 bg-gradient-to-br from-surface to-charcoal p-5 shadow-[0_0_25px_rgba(255,90,31,0.1)]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/40 bg-accent/20 text-accent">
                  <Presentation className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-ivory">
                  Total Experience: {edu.total_experience}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Dedicated to explaining concepts clearly, interacting with students, and making classroom learning engaging.
                </p>
              </motion.article>
            </div>
          </div>
        </section>
      ) : null}

      {/* 4. Demo Lecture — Watch Shubham Teach */}
      {edu.show_demo_section ? (
        <section
          id="demo-lecture"
          className="scroll-mt-20 border-b border-borderSubtle bg-gradient-to-b from-charcoal via-[#161616] to-charcoal py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="A Glimpse Into My Teaching Style"
              title="See Me in Action"
              subtitle={edu.demo_video_description}
            />

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="overflow-hidden rounded-2xl border border-borderSubtle bg-surface shadow-2xl"
            >
              {embedUrl ? (
                <div className="aspect-video w-full bg-charcoal">
                  <iframe
                    src={embedUrl}
                    title="Shubham Pratap Verma Demo Lecture"
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
              ) : (
                <div className="flex aspect-video w-full flex-col items-center justify-center bg-charcoal p-6 text-center">
                  <Play className="h-12 w-12 text-accent" aria-hidden="true" />
                  <p className="mt-3 text-sm text-muted">
                    Watch the demo lecture directly on YouTube.
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-4 border-t border-borderSubtle bg-surface/90 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-display text-base font-bold text-ivory sm:text-lg">
                    Classroom Demo Lecture
                  </h3>
                  <p className="mt-0.5 text-xs text-muted sm:text-sm">
                    {edu.demo_video_description}
                  </p>
                </div>

                <AnchorButton
                  href={safeVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                  className="shrink-0 justify-center"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span>Watch Demo Lecture</span>
                </AnchorButton>
              </div>
            </motion.div>
          </div>
        </section>
      ) : null}

      {/* 5. Beyond Academics — A Curious Mind */}
      {edu.show_curiosity_section ? (
        <section
          id="curiosity"
          className="scroll-mt-20 border-b border-borderSubtle bg-charcoal py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Beyond Academics"
              title={edu.curiosity_heading}
              subtitle={edu.curiosity_description}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {edu.interests.map((interest, idx) => {
                const Icon = INTEREST_ICONS[idx % INTEREST_ICONS.length] ?? Sparkles;
                return (
                  <motion.div
                    key={interest.title}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: idx * 0.05 }}
                    className="rounded-2xl border border-borderSubtle bg-surface/80 p-5 transition-all hover:border-accent/50"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-ivory">
                      {interest.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {interest.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* 6. Personal Philosophy Section */}
      {edu.show_philosophy_section ? (
        <section className="relative overflow-hidden bg-gradient-to-b from-charcoal via-surface/40 to-charcoal py-14 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="rounded-3xl border border-accent/30 bg-surface/70 p-8 shadow-[0_0_50px_rgba(255,90,31,0.12)] backdrop-blur-md sm:p-12"
            >
              <Sparkles className="mx-auto h-7 w-7 text-accent" aria-hidden="true" />
              <blockquote className="mt-5 font-display text-2xl font-black leading-tight text-ivory sm:text-3xl lg:text-4xl">
                &ldquo;{edu.philosophy_quote}&rdquo;
              </blockquote>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                {edu.philosophy_support}
              </p>
            </motion.div>
          </div>
        </section>
      ) : null}
    </>
  );

  return embedded ? (
    <div id="education">{content}</div>
  ) : (
    <PublicLayout
      siteTitle={siteTitle}
      tagline={tagline}
      footerText={footerText}
      activeSection="education"
    >
      {content}
    </PublicLayout>
  );
}

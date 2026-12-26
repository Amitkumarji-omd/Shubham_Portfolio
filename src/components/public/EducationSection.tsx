import { useEffect, useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { SectionHeading } from '../common/SectionHeading';
import { DEFAULT_EDUCATION_SETTINGS } from '../../data/defaultPortfolioData';
import { fetchEducationSettings } from '../../services/educationService';
import type { EducationSettings } from '../../types/portfolio';

export function EducationSection() {
  const [education, setEducation] = useState<EducationSettings>(DEFAULT_EDUCATION_SETTINGS);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const result = await fetchEducationSettings();
      if (mounted) setEducation(result);
    };
    void load();
    window.addEventListener('education-updated', load);
    window.addEventListener('storage', load);
    return () => {
      mounted = false;
      window.removeEventListener('education-updated', load);
      window.removeEventListener('storage', load);
    };
  }, []);

  if (!education.show_academic_section) return null;

  return (
    <section
      id="education"
      className="scroll-mt-20 border-b border-borderSubtle bg-gradient-to-b from-charcoal via-surface/30 to-charcoal py-10 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Education" title="Academic Foundation" />
        <article className="rounded-2xl border border-borderSubtle bg-surface/90 p-6 shadow-xl sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-accent/40 bg-charcoal text-accent">
              <GraduationCap className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="font-display text-xl font-bold text-ivory sm:text-2xl">
                  {education.qualification_title}
                </h3>
                <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                  {education.qualification_status}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ivory/90 sm:text-base sm:leading-7">
                {education.qualification_description}
              </p>
              {(education.institution_name || education.graduation_year) && (
                <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted">
                  {education.institution_name && (
                    <span className="rounded-lg border border-borderSubtle bg-charcoal px-3 py-1.5">
                      Institution: <strong className="text-ivory">{education.institution_name}</strong>
                    </span>
                  )}
                  {education.graduation_year && (
                    <span className="rounded-lg border border-borderSubtle bg-charcoal px-3 py-1.5">
                      Year: <strong className="text-ivory">{education.graduation_year}</strong>
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import {
  fetchEducationSettings,
  updateEducationSettings,
} from '../../../services/educationService';
import { DEFAULT_EDUCATION_SETTINGS } from '../../../data/defaultPortfolioData';
import type { EducationSettings } from '../../../types/portfolio';
import { Button } from '../../common/Button';
import {
  AdminFeedbackBanner,
  type FeedbackState,
} from '../AdminFeedbackBanner';
import { ImageUploader } from '../ImageUploader';

export function EducationEditor() {
  const [form, setForm] = useState<EducationSettings>(DEFAULT_EDUCATION_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  useEffect(() => {
    void (async () => {
      const data = await fetchEducationSettings();
      setForm(data);
      setLoading(false);
    })();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);
    try {
      const updated = await updateEducationSettings(form.id, {
        hero_heading: form.hero_heading,
        hero_subtitle: form.hero_subtitle,
        teacher_image: form.teacher_image,
        qualification_title: form.qualification_title,
        qualification_status: form.qualification_status,
        qualification_description: form.qualification_description,
        institution_name: form.institution_name,
        graduation_year: form.graduation_year,
        teaching_heading: form.teaching_heading,
        teaching_summary: form.teaching_summary,
        total_experience: form.total_experience,
        school_experience_details: form.school_experience_details,
        coaching_experience_details: form.coaching_experience_details,
        demo_video_url: form.demo_video_url,
        demo_video_description: form.demo_video_description,
        curiosity_heading: form.curiosity_heading,
        curiosity_description: form.curiosity_description,
        interests: form.interests,
        philosophy_quote: form.philosophy_quote,
        philosophy_support: form.philosophy_support,
        show_academic_section: form.show_academic_section,
        show_teaching_section: form.show_teaching_section,
        show_demo_section: form.show_demo_section,
        show_curiosity_section: form.show_curiosity_section,
        show_philosophy_section: form.show_philosophy_section,
      });
      setForm(updated);
      setFeedback({
        type: 'success',
        message: 'Education & Teaching Journey settings saved and published.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to save education settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-3xl border border-borderSubtle bg-surface p-8 text-sm text-muted">
        Loading Education settings...
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-borderSubtle bg-surface p-5 sm:p-8">
      <h2 className="font-display text-xl font-bold text-ivory">
        Education &amp; Teaching Journey
      </h2>
      <p className="mt-1 text-sm text-muted">
        Manage your academic qualification, teaching experience, demo lecture URL, teacher photo, and section visibility.
      </p>

      <form onSubmit={handleSave} className="mt-6 space-y-6">
        <AdminFeedbackBanner feedback={feedback} />

        {/* Hero */}
        <div className="space-y-4 rounded-2xl border border-borderSubtle bg-charcoal/50 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-accent">
            Hero Section
          </h3>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
              Hero Heading
            </label>
            <input
              type="text"
              value={form.hero_heading}
              onChange={(e) => setForm({ ...form, hero_heading: e.target.value })}
              className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
              Hero Supporting Text
            </label>
            <textarea
              rows={2}
              value={form.hero_subtitle}
              onChange={(e) => setForm({ ...form, hero_subtitle: e.target.value })}
              className="w-full rounded-xl border border-borderSubtle bg-charcoal px-4 py-3 text-sm text-ivory focus:border-accent focus:outline-none"
            />
          </div>
          <ImageUploader
            label="Teacher Photograph"
            folder="profile"
            aspect="portrait"
            value={form.teacher_image ?? ''}
            onChange={(url) => setForm({ ...form, teacher_image: url || null })}
            helperText="Authentic classroom / teaching photograph."
          />
        </div>

        {/* Academic Foundation */}
        <div className="space-y-4 rounded-2xl border border-borderSubtle bg-charcoal/50 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-accent">
              Academic Foundation
            </h3>
            <label className="flex items-center gap-2 text-xs text-ivory">
              <input
                type="checkbox"
                checked={form.show_academic_section}
                onChange={(e) =>
                  setForm({ ...form, show_academic_section: e.target.checked })
                }
                className="h-4 w-4 accent-[#FF5A1F]"
              />
              Show Section
            </label>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                Qualification
              </label>
              <input
                type="text"
                value={form.qualification_title}
                onChange={(e) =>
                  setForm({ ...form, qualification_title: e.target.value })
                }
                className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                Status
              </label>
              <input
                type="text"
                value={form.qualification_status}
                onChange={(e) =>
                  setForm({ ...form, qualification_status: e.target.value })
                }
                className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                College / University (Optional)
              </label>
              <input
                type="text"
                placeholder="Leave blank if unpublished"
                value={form.institution_name}
                onChange={(e) =>
                  setForm({ ...form, institution_name: e.target.value })
                }
                className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                Graduation Year (Optional)
              </label>
              <input
                type="text"
                placeholder="Leave blank if unpublished"
                value={form.graduation_year}
                onChange={(e) =>
                  setForm({ ...form, graduation_year: e.target.value })
                }
                className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Teaching Experience */}
        <div className="space-y-4 rounded-2xl border border-borderSubtle bg-charcoal/50 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-accent">
              Teaching Experience
            </h3>
            <label className="flex items-center gap-2 text-xs text-ivory">
              <input
                type="checkbox"
                checked={form.show_teaching_section}
                onChange={(e) =>
                  setForm({ ...form, show_teaching_section: e.target.checked })
                }
                className="h-4 w-4 accent-[#FF5A1F]"
              />
              Show Section
            </label>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                Section Heading
              </label>
              <input
                type="text"
                value={form.teaching_heading}
                onChange={(e) =>
                  setForm({ ...form, teaching_heading: e.target.value })
                }
                className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                Total Experience
              </label>
              <input
                type="text"
                value={form.total_experience}
                onChange={(e) =>
                  setForm({ ...form, total_experience: e.target.value })
                }
                className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
              School Teaching Details
            </label>
            <textarea
              rows={2}
              value={form.school_experience_details}
              onChange={(e) =>
                setForm({ ...form, school_experience_details: e.target.value })
              }
              className="w-full rounded-xl border border-borderSubtle bg-charcoal px-4 py-3 text-sm text-ivory focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
              Coaching Centre Details
            </label>
            <textarea
              rows={2}
              value={form.coaching_experience_details}
              onChange={(e) =>
                setForm({ ...form, coaching_experience_details: e.target.value })
              }
              className="w-full rounded-xl border border-borderSubtle bg-charcoal px-4 py-3 text-sm text-ivory focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        {/* Demo Lecture */}
        <div className="space-y-4 rounded-2xl border border-borderSubtle bg-charcoal/50 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-accent">
              Demo Lecture
            </h3>
            <label className="flex items-center gap-2 text-xs text-ivory">
              <input
                type="checkbox"
                checked={form.show_demo_section}
                onChange={(e) =>
                  setForm({ ...form, show_demo_section: e.target.checked })
                }
                className="h-4 w-4 accent-[#FF5A1F]"
              />
              Show Section
            </label>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
              Demo Lecture YouTube URL
            </label>
            <input
              type="url"
              value={form.demo_video_url}
              onChange={(e) =>
                setForm({ ...form, demo_video_url: e.target.value })
              }
              className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
              Demo Description
            </label>
            <textarea
              rows={2}
              value={form.demo_video_description}
              onChange={(e) =>
                setForm({ ...form, demo_video_description: e.target.value })
              }
              className="w-full rounded-xl border border-borderSubtle bg-charcoal px-4 py-3 text-sm text-ivory focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        {/* Curiosity & Philosophy */}
        <div className="space-y-4 rounded-2xl border border-borderSubtle bg-charcoal/50 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-accent">
              Learning Interests &amp; Philosophy
            </h3>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-xs text-ivory">
                <input
                  type="checkbox"
                  checked={form.show_curiosity_section}
                  onChange={(e) =>
                    setForm({ ...form, show_curiosity_section: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#FF5A1F]"
                />
                Show Interests
              </label>
              <label className="flex items-center gap-2 text-xs text-ivory">
                <input
                  type="checkbox"
                  checked={form.show_philosophy_section}
                  onChange={(e) =>
                    setForm({ ...form, show_philosophy_section: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#FF5A1F]"
                />
                Show Philosophy
              </label>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
              Personal Philosophy Quote
            </label>
            <input
              type="text"
              value={form.philosophy_quote}
              onChange={(e) =>
                setForm({ ...form, philosophy_quote: e.target.value })
              }
              className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-2">
          <Button type="submit" disabled={saving}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Education Settings'}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}

import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import type { SiteSettings } from '../../../types/portfolio';
import {
  homepageEditorSchema,
  type HomepageEditorValues,
} from '../../../schemas/adminSchemas';
import { updateSiteSettings } from '../../../services/adminService';
import { Button } from '../../common/Button';
import {
  AdminFeedbackBanner,
  type FeedbackState,
} from '../AdminFeedbackBanner';
import { ImageUploader } from '../ImageUploader';

interface HomepageEditorProps {
  settings: SiteSettings;
  onSaved: () => Promise<void>;
}

export function HomepageEditor({ settings, onSaved }: HomepageEditorProps) {
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<HomepageEditorValues>({
    resolver: zodResolver(homepageEditorSchema),
    defaultValues: {
      hero_heading: settings.hero_heading,
      hero_subtitle: settings.hero_subtitle,
      hero_cta_primary_text: settings.hero_cta_primary_text,
      hero_cta_primary_link: settings.hero_cta_primary_link,
      hero_cta_secondary_text: settings.hero_cta_secondary_text,
      hero_cta_secondary_link: settings.hero_cta_secondary_link,
      hero_image: settings.hero_image ?? '',
      profile_image: settings.profile_image ?? '',
    },
  });

  const onSubmit = async (values: HomepageEditorValues) => {
    setFeedback(null);
    try {
      await updateSiteSettings(settings.id, {
        hero_heading: values.hero_heading,
        hero_subtitle: values.hero_subtitle,
        hero_cta_primary_text: values.hero_cta_primary_text,
        hero_cta_primary_link: values.hero_cta_primary_link,
        hero_cta_secondary_text: values.hero_cta_secondary_text,
        hero_cta_secondary_link: values.hero_cta_secondary_link,
        hero_image: values.hero_image || null,
        profile_image: values.profile_image || null,
      });
      await onSaved();
      setFeedback({
        type: 'success',
        message: 'Homepage hero settings saved and published.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to save homepage.',
      });
    }
  };

  return (
    <div className="rounded-3xl border border-borderSubtle bg-surface p-5 sm:p-8">
      <h2 className="font-display text-xl font-bold text-ivory">
        Homepage &amp; Hero Editor
      </h2>
      <p className="mt-1 text-sm text-muted">
        Customize your main headline, subtitle, action buttons, and hero media.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-6 space-y-5"
      >
        <AdminFeedbackBanner feedback={feedback} />

        <div>
          <label
            htmlFor="hero_heading"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Hero Heading *
          </label>
          <input
            id="hero_heading"
            type="text"
            {...register('hero_heading')}
            className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
          />
          {errors.hero_heading ? (
            <p className="mt-1 text-xs text-accent">
              {errors.hero_heading.message}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="hero_subtitle"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Supporting Subtitle *
          </label>
          <textarea
            id="hero_subtitle"
            rows={2}
            {...register('hero_subtitle')}
            className="w-full rounded-xl border border-borderSubtle bg-charcoal px-4 py-3 text-sm text-ivory focus:border-accent focus:outline-none"
          />
          {errors.hero_subtitle ? (
            <p className="mt-1 text-xs text-accent">
              {errors.hero_subtitle.message}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="hero_cta_primary_text"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Primary Button Text *
            </label>
            <input
              id="hero_cta_primary_text"
              type="text"
              {...register('hero_cta_primary_text')}
              className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
            />
            {errors.hero_cta_primary_text ? (
              <p className="mt-1 text-xs text-accent">
                {errors.hero_cta_primary_text.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="hero_cta_primary_link"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Primary Button Link *
            </label>
            <input
              id="hero_cta_primary_link"
              type="text"
              placeholder="#comedy"
              {...register('hero_cta_primary_link')}
              className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
            />
            {errors.hero_cta_primary_link ? (
              <p className="mt-1 text-xs text-accent">
                {errors.hero_cta_primary_link.message}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="hero_cta_secondary_text"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Secondary Button Text *
            </label>
            <input
              id="hero_cta_secondary_text"
              type="text"
              {...register('hero_cta_secondary_text')}
              className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
            />
            {errors.hero_cta_secondary_text ? (
              <p className="mt-1 text-xs text-accent">
                {errors.hero_cta_secondary_text.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="hero_cta_secondary_link"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Secondary Button Link *
            </label>
            <input
              id="hero_cta_secondary_link"
              type="text"
              placeholder="#contact"
              {...register('hero_cta_secondary_link')}
              className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
            />
            {errors.hero_cta_secondary_link ? (
              <p className="mt-1 text-xs text-accent">
                {errors.hero_cta_secondary_link.message}
              </p>
            ) : null}
          </div>
        </div>

        <div className="space-y-4">
          <Controller
            control={control}
            name="hero_image"
            render={({ field }) => (
              <ImageUploader
                label="Hero Stage Photograph"
                folder="hero"
                aspect="portrait"
                value={field.value}
                onChange={field.onChange}
                helperText="Displayed prominently on your homepage hero."
              />
            )}
          />
          {errors.hero_image ? (
            <p className="text-xs text-accent">{errors.hero_image.message}</p>
          ) : null}

          <Controller
            control={control}
            name="profile_image"
            render={({ field }) => (
              <ImageUploader
                label="Profile Portrait Photograph"
                folder="profile"
                aspect="portrait"
                value={field.value}
                onChange={field.onChange}
                helperText="Used in your About section bio card."
              />
            )}
          />
          {errors.profile_image ? (
            <p className="text-xs text-accent">
              {errors.profile_image.message}
            </p>
          ) : null}
        </div>

        <div className="pt-2">
          <Button type="submit" disabled={isSubmitting}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? 'Saving...' : 'Save Homepage'}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}

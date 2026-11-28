import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import type { SiteSettings } from '../../../types/portfolio';
import {
  aboutEditorSchema,
  type AboutEditorValues,
} from '../../../schemas/adminSchemas';
import { updateSiteSettings } from '../../../services/adminService';
import { Button } from '../../common/Button';
import {
  AdminFeedbackBanner,
  type FeedbackState,
} from '../AdminFeedbackBanner';
import { ImageUploader } from '../ImageUploader';

interface AboutEditorProps {
  settings: SiteSettings;
  onSaved: () => Promise<void>;
}

export function AboutEditor({ settings, onSaved }: AboutEditorProps) {
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AboutEditorValues>({
    resolver: zodResolver(aboutEditorSchema),
    defaultValues: {
      about_intro: settings.about_intro,
      comedy_style: settings.comedy_style,
      about_text: settings.about_text,
      profile_image: settings.profile_image ?? '',
    },
  });

  const onSubmit = async (values: AboutEditorValues) => {
    setFeedback(null);
    try {
      await updateSiteSettings(settings.id, {
        about_intro: values.about_intro,
        comedy_style: values.comedy_style,
        about_text: values.about_text,
        profile_image: values.profile_image || null,
      });
      await onSaved();
      setFeedback({
        type: 'success',
        message: 'About section & biography saved successfully.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to save About section.',
      });
    }
  };

  return (
    <div className="rounded-3xl border border-borderSubtle bg-surface p-5 sm:p-8">
      <h2 className="font-display text-xl font-bold text-ivory">
        About &amp; Biography Editor
      </h2>
      <p className="mt-1 text-sm text-muted">
        Keep your comedian bio, introduction, comedy style, and portrait up to
        date.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-6 space-y-5"
      >
        <AdminFeedbackBanner feedback={feedback} />

        <div>
          <label
            htmlFor="about_intro"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Professional Introduction *
          </label>
          <input
            id="about_intro"
            type="text"
            {...register('about_intro')}
            className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
          />
          {errors.about_intro ? (
            <p className="mt-1 text-xs text-accent">
              {errors.about_intro.message}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="comedy_style"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Comedy Style *
          </label>
          <input
            id="comedy_style"
            type="text"
            {...register('comedy_style')}
            className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
          />
          {errors.comedy_style ? (
            <p className="mt-1 text-xs text-accent">
              {errors.comedy_style.message}
            </p>
          ) : null}
        </div>

        <div>
          <Controller
            control={control}
            name="profile_image"
            render={({ field }) => (
              <ImageUploader
                label="Profile Photograph"
                folder="profile"
                aspect="portrait"
                value={field.value}
                onChange={field.onChange}
                helperText="Upload Shubham's real portrait photo (4:5 aspect recommended)."
              />
            )}
          />
          {errors.profile_image ? (
            <p className="mt-1 text-xs text-accent">
              {errors.profile_image.message}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="about_text"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Biography * (separate paragraphs with a blank line)
          </label>
          <textarea
            id="about_text"
            rows={9}
            {...register('about_text')}
            className="w-full rounded-xl border border-borderSubtle bg-charcoal px-4 py-3 text-sm leading-relaxed text-ivory focus:border-accent focus:outline-none"
          />
          {errors.about_text ? (
            <p className="mt-1 text-xs text-accent">
              {errors.about_text.message}
            </p>
          ) : null}
        </div>

        <div className="pt-2">
          <Button type="submit" disabled={isSubmitting}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? 'Saving...' : 'Save About Section'}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import type { SiteSettings } from '../../../types/portfolio';
import {
  websiteSettingsSchema,
  type WebsiteSettingsValues,
} from '../../../schemas/adminSchemas';
import { updateSiteSettings } from '../../../services/adminService';
import { Button } from '../../common/Button';
import {
  AdminFeedbackBanner,
  type FeedbackState,
} from '../AdminFeedbackBanner';

interface WebsiteSettingsEditorProps {
  settings: SiteSettings;
  onSaved: () => Promise<void>;
}

export function WebsiteSettingsEditor({
  settings,
  onSaved,
}: WebsiteSettingsEditorProps) {
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<WebsiteSettingsValues>({
    resolver: zodResolver(websiteSettingsSchema),
    defaultValues: {
      site_title: settings.site_title,
      seo_title: settings.seo_title,
      seo_description: settings.seo_description,
      footer_text: settings.footer_text,
      published: settings.published,
    },
  });

  const onSubmit = async (values: WebsiteSettingsValues) => {
    setFeedback(null);
    try {
      await updateSiteSettings(settings.id, values);
      await onSaved();
      setFeedback({
        type: 'success',
        message: 'Website & SEO settings saved successfully.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to save settings.',
      });
    }
  };

  return (
    <div className="rounded-3xl border border-borderSubtle bg-surface p-5 sm:p-8">
      <h2 className="font-display text-xl font-bold text-ivory">
        Website &amp; SEO Settings
      </h2>
      <p className="mt-1 text-sm text-muted">
        Control site title, search engine metadata, footer text, and public
        visibility.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-6 space-y-5"
      >
        <AdminFeedbackBanner feedback={feedback} />

        <div>
          <label
            htmlFor="site_title"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Website Title *
          </label>
          <input
            id="site_title"
            type="text"
            {...register('site_title')}
            className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
          />
          {errors.site_title ? (
            <p className="mt-1 text-xs text-accent">
              {errors.site_title.message}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="seo_title"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
          >
            SEO Page Title *
          </label>
          <input
            id="seo_title"
            type="text"
            {...register('seo_title')}
            className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-muted">
            Controls the browser tab title (at the top of your browser window) and Google search headline.
          </p>
          {errors.seo_title ? (
            <p className="mt-1 text-xs text-accent">
              {errors.seo_title.message}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="seo_description"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
          >
            SEO Meta Description *
          </label>
          <textarea
            id="seo_description"
            rows={3}
            {...register('seo_description')}
            className="w-full rounded-xl border border-borderSubtle bg-charcoal px-4 py-3 text-sm text-ivory focus:border-accent focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-muted">
            Controls Google search snippets and link preview descriptions on WhatsApp / social media.
          </p>
          {errors.seo_description ? (
            <p className="mt-1 text-xs text-accent">
              {errors.seo_description.message}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="footer_text"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Footer Copyright Text *
          </label>
          <input
            id="footer_text"
            type="text"
            {...register('footer_text')}
            className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
          />
          {errors.footer_text ? (
            <p className="mt-1 text-xs text-accent">
              {errors.footer_text.message}
            </p>
          ) : null}
        </div>

        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-2xl border border-borderSubtle bg-charcoal px-4 py-3">
          <input
            type="checkbox"
            {...register('published')}
            className="h-4 w-4 accent-[#FF5A1F]"
          />
          <span className="text-sm font-medium text-ivory">
            Publish public portfolio website
          </span>
        </label>

        <div className="pt-2">
          <Button type="submit" disabled={isSubmitting}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? 'Saving...' : 'Save Website Settings'}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}

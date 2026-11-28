import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import type { SocialLink, SocialPlatform } from '../../../types/portfolio';
import {
  socialLinksFormSchema,
  type SocialLinksFormValues,
} from '../../../schemas/adminSchemas';
import { saveSocialLinks } from '../../../services/adminService';
import { Button } from '../../common/Button';
import {
  AdminFeedbackBanner,
  type FeedbackState,
} from '../AdminFeedbackBanner';

interface SocialMediaEditorProps {
  socialLinks: SocialLink[];
  onSaved: () => Promise<void>;
}

const PLATFORM_LABELS: Record<SocialPlatform, string> = {
  instagram: 'Instagram',
  youtube: 'YouTube',
  facebook: 'Facebook',
  x: 'X (Twitter)',
};

export function SocialMediaEditor({
  socialLinks,
  onSaved,
}: SocialMediaEditorProps) {
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SocialLinksFormValues>({
    resolver: zodResolver(socialLinksFormSchema),
    defaultValues: {
      links: socialLinks.map((item) => ({
        id: item.id,
        platform: item.platform,
        url: item.url ?? '',
        enabled: item.enabled,
        display_order: item.display_order,
      })),
    },
  });

  const { fields } = useFieldArray({ control, name: 'links' });

  const onSubmit = async (values: SocialLinksFormValues) => {
    setFeedback(null);
    try {
      await saveSocialLinks(
        values.links.map((item) => ({
          id: item.id,
          platform: item.platform,
          url: item.url || null,
          enabled: item.enabled,
          display_order: item.display_order,
        }))
      );
      await onSaved();
      setFeedback({
        type: 'success',
        message: 'Social media channels saved successfully.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to save social links.',
      });
    }
  };

  return (
    <div className="rounded-3xl border border-borderSubtle bg-surface p-5 sm:p-8">
      <h2 className="font-display text-xl font-bold text-ivory">
        Social Media Links
      </h2>
      <p className="mt-1 text-sm text-muted">
        Only enabled platforms with valid URLs appear on your public portfolio.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-6 space-y-4"
      >
        <AdminFeedbackBanner feedback={feedback} />

        {fields.map((field, index) => {
          const fieldError = errors.links?.[index];
          return (
            <div
              key={field.id}
              className="rounded-2xl border border-borderSubtle bg-charcoal p-4 sm:p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-display text-base font-bold text-ivory">
                  {PLATFORM_LABELS[field.platform]}
                </p>

                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2.5 text-xs font-semibold text-ivory">
                  <input
                    type="checkbox"
                    {...register(`links.${index}.enabled`)}
                    className="h-4 w-4 accent-[#FF5A1F]"
                  />
                  <span>Show on public portfolio</span>
                </label>
              </div>

              <div className="mt-3">
                <input
                  type="url"
                  aria-label={`${PLATFORM_LABELS[field.platform]} URL`}
                  placeholder={`https://${field.platform === 'x' ? 'x.com' : `${field.platform}.com`}/...`}
                  {...register(`links.${index}.url`)}
                  className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-surface px-4 text-sm text-ivory placeholder:text-muted/60 focus:border-accent focus:outline-none"
                />
                {fieldError?.url ? (
                  <p className="mt-1.5 text-xs text-accent">
                    {fieldError.url.message}
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}

        <div className="pt-2">
          <Button type="submit" disabled={isSubmitting}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? 'Saving...' : 'Save Social Channels'}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}

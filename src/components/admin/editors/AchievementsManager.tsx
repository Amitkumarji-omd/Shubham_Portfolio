import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import type { Achievement } from '../../../types/portfolio';
import {
  achievementSchema,
  type AchievementFormValues,
} from '../../../schemas/adminSchemas';
import {
  createAchievement,
  deleteAchievement,
  swapOrder,
  updateAchievement,
} from '../../../services/adminService';
import { deletePortfolioImage } from '../../../services/storageService';
import { Button } from '../../common/Button';
import {
  AdminFeedbackBanner,
  type FeedbackState,
} from '../AdminFeedbackBanner';
import { ImageUploader } from '../ImageUploader';

interface AchievementsManagerProps {
  achievements: Achievement[];
  onSaved: () => Promise<void>;
}

export function AchievementsManager({
  achievements,
  onSaved,
}: AchievementsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AchievementFormValues>({
    resolver: zodResolver(achievementSchema),
    defaultValues: {
      title: '',
      description: '',
      venue: '',
      achievement_date: '',
      image_url: '',
      published: true,
    },
  });

  const startEdit = (item: Achievement) => {
    setFeedback(null);
    setEditingId(item.id);
    reset({
      title: item.title,
      description: item.description,
      venue: item.venue ?? '',
      achievement_date: item.achievement_date ?? '',
      image_url: item.image_url ?? '',
      published: item.published,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    reset({
      title: '',
      description: '',
      venue: '',
      achievement_date: '',
      image_url: '',
      published: true,
    });
  };

  const onSubmit = async (values: AchievementFormValues) => {
    setFeedback(null);
    try {
      const payload = {
        title: values.title,
        description: values.description,
        venue: values.venue || null,
        achievement_date: values.achievement_date || null,
        image_url: values.image_url || null,
        published: values.published,
      };

      if (editingId) {
        await updateAchievement(editingId, payload);
        setFeedback({ type: 'success', message: 'Achievement updated.' });
      } else {
        const nextOrder =
          achievements.reduce(
            (max, item) => Math.max(max, item.display_order),
            0
          ) + 1;
        await createAchievement({
          ...payload,
          display_order: nextOrder,
        });
        setFeedback({ type: 'success', message: 'Achievement added.' });
      }
      cancelEdit();
      await onSaved();
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to save achievement.',
      });
    }
  };

  const handleTogglePublished = async (item: Achievement) => {
    setFeedback(null);
    try {
      await updateAchievement(item.id, { published: !item.published });
      await onSaved();
      setFeedback({
        type: 'success',
        message: item.published
          ? 'Achievement unpublished.'
          : 'Achievement published.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Update failed.',
      });
    }
  };

  const handleDelete = async (item: Achievement) => {
    setFeedback(null);
    try {
      await deleteAchievement(item.id);
      if (item.image_url) {
        try {
          await deletePortfolioImage(item.image_url);
        } catch {
          // Ignore storage cleanup error after DB record deletion
        }
      }
      if (editingId === item.id) cancelEdit();
      await onSaved();
      setFeedback({ type: 'success', message: 'Achievement deleted.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Delete failed.',
      });
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= achievements.length) return;
    setFeedback(null);
    try {
      await swapOrder(
        'achievements',
        achievements[index],
        achievements[targetIndex]
      );
      await onSaved();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Reorder failed.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-borderSubtle bg-surface p-5 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-ivory">
              {editingId ? 'Edit Achievement' : 'Add Stage Achievement'}
            </h2>
            <p className="mt-1 text-sm text-muted">
              Highlight comedy clubs, open mic milestones, and stage highlights.
            </p>
          </div>
          {editingId ? (
            <button
              type="button"
              onClick={cancelEdit}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-borderSubtle px-3.5 text-xs text-muted hover:text-ivory"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
          ) : null}
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-6 space-y-4"
        >
          <AdminFeedbackBanner feedback={feedback} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ach_title"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Title *
              </label>
              <input
                id="ach_title"
                type="text"
                placeholder="e.g. Performed at The Habitat"
                {...register('title')}
                className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
              />
              {errors.title ? (
                <p className="mt-1 text-xs text-accent">
                  {errors.title.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="ach_venue"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Venue / Label
              </label>
              <input
                id="ach_venue"
                type="text"
                placeholder="e.g. The Habitat, Mumbai"
                {...register('venue')}
                className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="ach_date"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Date / Stage Tag
            </label>
            <input
              id="ach_date"
              type="text"
              placeholder="e.g. Live Stage / 2025"
              {...register('achievement_date')}
              className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <Controller
              control={control}
              name="image_url"
              render={({ field }) => (
                <ImageUploader
                  label="Stage / Achievement Photograph"
                  folder="achievements"
                  aspect="landscape"
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            {errors.image_url ? (
              <p className="mt-1 text-xs text-accent">
                {errors.image_url.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="ach_desc"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Description *
            </label>
            <textarea
              id="ach_desc"
              rows={3}
              {...register('description')}
              className="w-full rounded-xl border border-borderSubtle bg-charcoal px-4 py-3 text-sm text-ivory focus:border-accent focus:outline-none"
            />
            {errors.description ? (
              <p className="mt-1 text-xs text-accent">
                {errors.description.message}
              </p>
            ) : null}
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-2xl border border-borderSubtle bg-charcoal px-4">
            <input
              type="checkbox"
              {...register('published')}
              className="h-4 w-4 accent-[#FF5A1F]"
            />
            <span className="text-sm font-medium text-ivory">
              Publish on public portfolio
            </span>
          </label>

          <Button type="submit" disabled={isSubmitting}>
            {editingId ? (
              <Save className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {isSubmitting
                ? 'Saving...'
                : editingId
                  ? 'Save Changes'
                  : 'Add Achievement'}
            </span>
          </Button>
        </form>
      </div>

      {/* Existing Achievements List */}
      <div className="rounded-3xl border border-borderSubtle bg-surface p-5 sm:p-8">
        <h3 className="font-display text-lg font-bold text-ivory">
          Saved Achievements ({achievements.length})
        </h3>
        {achievements.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            No achievements added yet.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {achievements.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-borderSubtle bg-charcoal p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-xs font-bold text-accent">
                      #{idx + 1}
                    </span>
                    <p className="font-display text-base font-bold text-ivory">
                      {item.title}
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        item.published
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-borderSubtle text-muted'
                      }`}
                    >
                      {item.published ? 'Published' : 'Hidden'}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-muted sm:text-sm">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => void handleMove(idx, -1)}
                    aria-label={`Move ${item.title} up`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderSubtle bg-surface text-ivory disabled:opacity-40"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === achievements.length - 1}
                    onClick={() => void handleMove(idx, 1)}
                    aria-label={`Move ${item.title} down`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderSubtle bg-surface text-ivory disabled:opacity-40"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleTogglePublished(item)}
                    aria-label={
                      item.published
                        ? `Unpublish ${item.title}`
                        : `Publish ${item.title}`
                    }
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderSubtle bg-surface text-ivory hover:border-accent"
                  >
                    {item.published ? (
                      <Eye className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-muted" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    aria-label={`Edit ${item.title}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderSubtle bg-surface text-ivory hover:border-accent"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item)}
                    aria-label={`Delete ${item.title}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderSubtle bg-surface text-red-300 hover:border-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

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
  Star,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import type { VideoItem } from '../../../types/portfolio';
import {
  videoSchema,
  type VideoFormValues,
} from '../../../schemas/adminSchemas';
import {
  createVideo,
  deleteVideo,
  swapOrder,
  updateVideo,
} from '../../../services/adminService';
import { deletePortfolioImage } from '../../../services/storageService';
import { getYouTubeThumbnailUrl } from '../../../utils/youtube';
import { Button } from '../../common/Button';
import {
  AdminFeedbackBanner,
  type FeedbackState,
} from '../AdminFeedbackBanner';
import { ImageUploader } from '../ImageUploader';

interface VideosManagerProps {
  videos: VideoItem[];
  onSaved: () => Promise<void>;
}

export function VideosManager({ videos, onSaved }: VideosManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<VideoFormValues>({
    resolver: zodResolver(videoSchema),
    defaultValues: {
      title: '',
      description: '',
      video_url: '',
      thumbnail_url: '',
      featured: false,
      published: true,
    },
  });

  const currentVideoUrl = watch('video_url');

  const handleAutoThumbnail = () => {
    const generated = getYouTubeThumbnailUrl(currentVideoUrl);
    if (generated) {
      setValue('thumbnail_url', generated, { shouldValidate: true });
      setFeedback({
        type: 'success',
        message: 'Generated YouTube thumbnail URL automatically.',
      });
    } else {
      setFeedback({
        type: 'error',
        message: 'Enter a valid YouTube link first to generate a thumbnail.',
      });
    }
  };

  const startEdit = (video: VideoItem) => {
    setFeedback(null);
    setEditingId(video.id);
    reset({
      title: video.title,
      description: video.description,
      video_url: video.video_url,
      thumbnail_url: video.thumbnail_url ?? '',
      featured: video.featured,
      published: video.published,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    reset({
      title: '',
      description: '',
      video_url: '',
      thumbnail_url: '',
      featured: false,
      published: true,
    });
  };

  const onSubmit = async (values: VideoFormValues) => {
    setFeedback(null);
    try {
      const autoThumb =
        values.thumbnail_url || getYouTubeThumbnailUrl(values.video_url) || null;

      const payload = {
        title: values.title,
        description: values.description,
        video_url: values.video_url,
        thumbnail_url: autoThumb,
        featured: values.featured,
        published: values.published,
      };

      if (editingId) {
        await updateVideo(editingId, payload);
        setFeedback({ type: 'success', message: 'Video updated successfully.' });
      } else {
        const nextOrder =
          videos.reduce((max, v) => Math.max(max, v.display_order), 0) + 1;
        await createVideo({
          ...payload,
          display_order: nextOrder,
        });
        setFeedback({ type: 'success', message: 'Video added to gallery.' });
      }
      cancelEdit();
      await onSaved();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save video.',
      });
    }
  };

  const handleToggleFeatured = async (video: VideoItem) => {
    setFeedback(null);
    try {
      await updateVideo(video.id, { featured: !video.featured });
      await onSaved();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to toggle featured.',
      });
    }
  };

  const handleTogglePublished = async (video: VideoItem) => {
    setFeedback(null);
    try {
      await updateVideo(video.id, { published: !video.published });
      await onSaved();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to update status.',
      });
    }
  };

  const handleDelete = async (video: VideoItem) => {
    setFeedback(null);
    try {
      await deleteVideo(video.id);
      if (video.thumbnail_url) {
        try {
          await deletePortfolioImage(video.thumbnail_url);
        } catch {
          // Ignore storage cleanup error after DB record deletion
        }
      }
      if (editingId === video.id) cancelEdit();
      await onSaved();
      setFeedback({ type: 'success', message: 'Video deleted.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Delete failed.',
      });
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= videos.length) return;
    setFeedback(null);
    try {
      await swapOrder('videos', videos[index], videos[targetIndex]);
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
              {editingId ? 'Edit Comedy Video' : 'Add YouTube Video'}
            </h2>
            <p className="mt-1 text-sm text-muted">
              Paste a YouTube URL — thumbnails auto-generate if left empty.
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

          <div>
            <label
              htmlFor="video_title"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Video Title *
            </label>
            <input
              id="video_title"
              type="text"
              placeholder="e.g. Crowd Work at The Habitat"
              {...register('title')}
              className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
            />
            {errors.title ? (
              <p className="mt-1 text-xs text-accent">{errors.title.message}</p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="video_url"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              YouTube Video URL *
            </label>
            <input
              id="video_url"
              type="url"
              placeholder="https://youtu.be/..."
              {...register('video_url')}
              className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
            />
            {errors.video_url ? (
              <p className="mt-1 text-xs text-accent">
                {errors.video_url.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Video Thumbnail (upload custom or auto-generate from YouTube)
              </span>
              <button
                type="button"
                onClick={handleAutoThumbnail}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-borderSubtle bg-charcoal px-3.5 text-xs font-semibold text-ivory transition hover:border-accent hover:text-accent"
              >
                <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Auto-Fill YouTube Thumb</span>
              </button>
            </div>

            <Controller
              control={control}
              name="thumbnail_url"
              render={({ field }) => (
                <ImageUploader
                  label="Custom Video Thumbnail"
                  folder="thumbnails"
                  aspect="landscape"
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            {errors.thumbnail_url ? (
              <p className="mt-1 text-xs text-accent">
                {errors.thumbnail_url.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="video_desc"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Description *
            </label>
            <textarea
              id="video_desc"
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

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-2xl border border-borderSubtle bg-charcoal px-4">
              <input
                type="checkbox"
                {...register('featured')}
                className="h-4 w-4 accent-[#FF5A1F]"
              />
              <span className="text-sm font-medium text-ivory">
                Feature this video first
              </span>
            </label>

            <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-2xl border border-borderSubtle bg-charcoal px-4">
              <input
                type="checkbox"
                {...register('published')}
                className="h-4 w-4 accent-[#FF5A1F]"
              />
              <span className="text-sm font-medium text-ivory">
                Publish to public gallery
              </span>
            </label>
          </div>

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
                  : 'Add Video'}
            </span>
          </Button>
        </form>
      </div>

      {/* Saved Videos */}
      <div className="rounded-3xl border border-borderSubtle bg-surface p-5 sm:p-8">
        <h3 className="font-display text-lg font-bold text-ivory">
          Saved Videos ({videos.length})
        </h3>
        {videos.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No videos added yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {videos.map((video, idx) => (
              <div
                key={video.id}
                className="flex flex-col gap-4 rounded-2xl border border-borderSubtle bg-charcoal p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-base font-bold text-ivory">
                      {video.title}
                    </p>
                    {video.featured ? (
                      <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                        Featured
                      </span>
                    ) : null}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        video.published
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-borderSubtle text-muted'
                      }`}
                    >
                      {video.published ? 'Published' : 'Hidden'}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-muted">
                    {video.video_url}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => void handleMove(idx, -1)}
                    aria-label={`Move ${video.title} up`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderSubtle bg-surface text-ivory disabled:opacity-40"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === videos.length - 1}
                    onClick={() => void handleMove(idx, 1)}
                    aria-label={`Move ${video.title} down`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderSubtle bg-surface text-ivory disabled:opacity-40"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleToggleFeatured(video)}
                    aria-label={`Toggle featured for ${video.title}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderSubtle bg-surface hover:border-accent"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        video.featured
                          ? 'fill-accent text-accent'
                          : 'text-muted'
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleTogglePublished(video)}
                    aria-label={
                      video.published
                        ? `Unpublish ${video.title}`
                        : `Publish ${video.title}`
                    }
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderSubtle bg-surface hover:border-accent"
                  >
                    {video.published ? (
                      <Eye className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-muted" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(video)}
                    aria-label={`Edit ${video.title}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderSubtle bg-surface text-ivory hover:border-accent"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(video)}
                    aria-label={`Delete ${video.title}`}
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

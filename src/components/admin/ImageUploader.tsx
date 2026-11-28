import { useId, useRef, useState } from 'react';
import { ImagePlus, Loader2, RefreshCw, Trash2 } from 'lucide-react';
import {
  deletePortfolioImage,
  uploadPortfolioImage,
  type MediaFolder,
} from '../../services/storageService';
import { validateImageFile } from '../../utils/imageUtils';

interface ImageUploaderProps {
  label: string;
  folder: MediaFolder;
  value: string;
  onChange: (nextUrl: string) => void;
  aspect?: 'portrait' | 'landscape';
  helperText?: string;
}

export function ImageUploader({
  label,
  folder,
  value,
  onChange,
  aspect = 'landscape',
  helperText,
}: ImageUploaderProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const nextUrl = await uploadPortfolioImage(file, folder, value || null);
      onChange(nextUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to upload image.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (!value) return;
    setError(null);
    setDeleting(true);
    try {
      await deletePortfolioImage(value);
      onChange('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete image.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const previewClass =
    aspect === 'portrait'
      ? 'aspect-[4/5] max-w-[200px]'
      : 'aspect-video max-w-sm';

  return (
    <div className="rounded-2xl border border-borderSubtle bg-charcoal p-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <label
          htmlFor={inputId}
          className="text-xs font-semibold uppercase tracking-wider text-muted"
        >
          {label}
        </label>
        <span className="text-[11px] text-muted">
          JPG, PNG, or WebP &middot; Max 5 MB (auto-optimized)
        </span>
      </div>

      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start">
        <div
          className={`w-full overflow-hidden rounded-xl border border-borderSubtle bg-surface ${previewClass}`}
        >
          {value ? (
            <img
              src={value}
              alt={`${label} preview`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center text-xs text-muted">
              <ImagePlus className="mb-2 h-6 w-6 text-accent/80" aria-hidden="true" />
              <span>No image uploaded yet</span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-3">
          <input
            ref={fileInputRef}
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => void handleFileSelected(e)}
            className="sr-only"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={uploading || deleting}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-charcoal transition hover:bg-[#ff703d] disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : value ? (
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {uploading
                  ? 'Optimizing & Uploading...'
                  : value
                    ? 'Replace Photo'
                    : 'Upload Photo'}
              </span>
            </button>

            {value ? (
              <button
                type="button"
                disabled={uploading || deleting}
                onClick={() => void handleRemove()}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-borderSubtle bg-surface px-4 py-2 text-xs font-medium text-red-300 transition hover:border-red-400 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{deleting ? 'Removing...' : 'Remove'}</span>
              </button>
            ) : null}
          </div>

          <div>
            <input
              type="url"
              aria-label={`${label} URL`}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Or paste an https:// image URL"
              className="min-h-[40px] w-full rounded-xl border border-borderSubtle bg-surface px-3 text-xs text-ivory placeholder:text-muted/60 focus:border-accent focus:outline-none"
            />
          </div>

          {helperText ? (
            <p className="text-xs text-muted">{helperText}</p>
          ) : null}

          {error ? (
            <p role="alert" className="text-xs font-medium text-red-300">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

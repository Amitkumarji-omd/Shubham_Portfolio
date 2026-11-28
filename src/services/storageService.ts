import { isSupabaseConfigured, requireSupabaseClient } from '../lib/supabase';
import { optimizeImageFile, validateImageFile } from '../utils/imageUtils';

export const MEDIA_BUCKET = 'portfolio-media';

export type MediaFolder = 'profile' | 'hero' | 'achievements' | 'thumbnails';

/**
 * Extracts the storage object path when a URL points to the portfolio-media bucket.
 */
export function extractStoragePathFromUrl(
  publicUrl: string | null | undefined
): string | null {
  if (!publicUrl) return null;
  const marker = `/storage/v1/object/public/${MEDIA_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  const path = publicUrl.slice(idx + marker.length).split('?')[0];
  return path ? decodeURIComponent(path) : null;
}

export async function deletePortfolioImage(
  publicUrl: string | null | undefined
): Promise<void> {
  if (!isSupabaseConfigured) return;
  const path = extractStoragePathFromUrl(publicUrl);
  if (!path) return;

  const client = requireSupabaseClient();
  const { error } = await client.storage.from(MEDIA_BUCKET).remove([path]);
  if (error) {
    throw new Error(`Failed to delete image from storage: ${error.message}`);
  }
}

export async function uploadPortfolioImage(
  rawFile: File,
  folder: MediaFolder,
  previousUrl?: string | null
): Promise<string> {
  const validationError = validateImageFile(rawFile);
  if (validationError) {
    throw new Error(validationError);
  }

  const maxDimension = folder === 'thumbnails' ? 1280 : 1600;
  const optimizedFile = await optimizeImageFile(rawFile, {
    maxDimension,
    quality: 0.84,
  });

  const postOptError = validateImageFile(optimizedFile);
  if (postOptError) {
    throw new Error(postOptError);
  }

  if (!isSupabaseConfigured) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(optimizedFile);
    });
  }

  const ext =
    optimizedFile.type === 'image/webp'
      ? 'webp'
      : optimizedFile.type === 'image/png'
        ? 'png'
        : 'jpg';

  const uniqueToken =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);

  const objectPath = `${folder}/${Date.now()}-${uniqueToken}.${ext}`;
  const client = requireSupabaseClient();

  const { error: uploadError } = await client.storage
    .from(MEDIA_BUCKET)
    .upload(objectPath, optimizedFile, {
      cacheControl: '31536000',
      contentType: optimizedFile.type,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Image upload failed: ${uploadError.message}`);
  }

  const { data } = client.storage.from(MEDIA_BUCKET).getPublicUrl(objectPath);

  // Best-effort cleanup of replaced bucket object
  if (previousUrl) {
    try {
      await deletePortfolioImage(previousUrl);
    } catch {
      // Do not fail upload if old object was already absent
    }
  }

  return data.publicUrl;
}

/**
 * Validates that a URL uses http: or https: to prevent unsafe protocol injection (e.g. javascript:).
 */
export function isSafeExternalUrl(rawUrl: string | null | undefined): rawUrl is string {
  if (!rawUrl) return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Validates internal section anchors (#comedy), relative paths (/), or safe http/https URLs.
 */
export function isSafeNavigationHref(rawHref: string | null | undefined): string {
  if (!rawHref) return '#home';
  const trimmed = rawHref.trim();
  if (trimmed.startsWith('#') && /^#[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  return isSafeExternalUrl(trimmed) ? trimmed : '#home';
}

/**
 * Formats an ISO YYYY-MM-DD date string into a readable Indian locale date.
 */
export function formatDisplayDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

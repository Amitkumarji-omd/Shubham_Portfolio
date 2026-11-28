import {
  ArrowUpRight,
  Facebook,
  Instagram,
  Share2,
  Youtube,
} from 'lucide-react';
import type { SocialLink, SocialPlatform } from '../../types/portfolio';
import { isSafeExternalUrl } from '../../utils/url';

interface SocialSectionProps {
  socialLinks: SocialLink[];
}

const PLATFORM_META: Record<
  SocialPlatform,
  { label: string; handleHint: string }
> = {
  instagram: {
    label: 'Instagram',
    handleHint: 'Reels, mic clips & behind-the-scenes',
  },
  youtube: {
    label: 'YouTube',
    handleHint: 'Stand-up sets & full comedy videos',
  },
  facebook: {
    label: 'Facebook',
    handleHint: 'Updates & event announcements',
  },
  x: {
    label: 'X (Twitter)',
    handleHint: 'One-liners, thoughts & show notes',
  },
};

function PlatformIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case 'instagram':
      return <Instagram className="h-5 w-5" aria-hidden="true" />;
    case 'youtube':
      return <Youtube className="h-5 w-5" aria-hidden="true" />;
    case 'facebook':
      return <Facebook className="h-5 w-5" aria-hidden="true" />;
    case 'x':
      return <Share2 className="h-5 w-5" aria-hidden="true" />;
  }
}

export function SocialSection({ socialLinks }: SocialSectionProps) {
  const validLinks = [...socialLinks]
    .filter((link) => link.enabled && isSafeExternalUrl(link.url))
    .sort((a, b) => a.display_order - b.display_order);

  if (validLinks.length === 0) {
    return null;
  }

  return (
    <div className="mt-10 border-t border-borderSubtle pt-10">
      <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="font-display text-lg font-bold text-ivory sm:text-xl">
          Follow on Stage &amp; Online
        </h3>
        <p className="text-xs text-muted sm:text-sm">
          Official active channels
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {validLinks.map((item) => {
          const meta = PLATFORM_META[item.platform];
          return (
            <a
              key={item.id}
              href={item.url!}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-[72px] items-center justify-between gap-4 rounded-2xl border border-borderSubtle bg-surface px-5 py-4 transition hover:border-accent"
            >
              <div className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent transition group-hover:bg-accent group-hover:text-charcoal">
                  <PlatformIcon platform={item.platform} />
                </span>
                <div>
                  <p className="font-display text-base font-bold text-ivory">
                    {meta.label}
                  </p>
                  <p className="text-xs text-muted">{meta.handleHint}</p>
                </div>
              </div>
              <ArrowUpRight
                className="h-5 w-5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                aria-hidden="true"
              />
            </a>
          );
        })}
      </div>
    </div>
  );
}

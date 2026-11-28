import { ExternalLink, Film, Sparkles, Tv } from 'lucide-react';
import { motion } from 'framer-motion';
import type { VideoItem } from '../../types/portfolio';
import { getYouTubeEmbedUrl } from '../../utils/youtube';
import { isSafeExternalUrl } from '../../utils/url';
import { SectionHeading } from '../common/SectionHeading';

interface VideoGallerySectionProps {
  videos: VideoItem[];
}

export function VideoGallerySection({ videos }: VideoGallerySectionProps) {
  const publishedVideos = [...videos]
    .filter((v) => v.published)
    .sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.display_order - b.display_order;
    });

  const featuredVideo =
    publishedVideos.find((v) => v.featured) ?? publishedVideos[0] ?? null;

  const embedUrl = featuredVideo
    ? getYouTubeEmbedUrl(featuredVideo.video_url)
    : null;

  return (
    <section
      id="comedy"
      className="scroll-mt-16 border-b border-borderSubtle bg-gradient-to-b from-charcoal via-[#161616] to-charcoal py-10 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="On Stage &amp; Camera"
          title="The Punchlines"
          subtitle="Watch Shubham live on stage finding humor in everyday chaos and relatable observations."
        />

        {featuredVideo ? (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4 }}
            className="mx-auto max-w-4xl"
          >
            <div className="overflow-hidden rounded-2xl border border-borderSubtle/80 bg-surface shadow-2xl">
              {/* Top Player Bar */}
              <div className="flex items-center justify-between border-b border-borderSubtle/70 bg-[#141414] px-4 py-2">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-500/80" />
                  <span className="h-2 w-2 rounded-full bg-yellow-500/80" />
                  <span className="h-2 w-2 rounded-full bg-green-500/80" />
                  <span className="ml-2 text-[10px] font-semibold uppercase tracking-wider text-muted">
                    Stand-Up Video
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[10px] font-bold text-accent">
                  <Tv className="h-3 w-3" />
                  <span>HD 1080p</span>
                </div>
              </div>

              {/* YouTube Player */}
              <div className="relative aspect-video w-full bg-black">
                {embedUrl ? (
                  <iframe
                    src={embedUrl}
                    title={featuredVideo.title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
                    <Film className="h-8 w-8 text-accent" aria-hidden="true" />
                    <p className="mt-2 text-xs text-muted">
                      Video preview unavailable.
                    </p>
                  </div>
                )}
              </div>

              {/* Bottom Info Bar */}
              <div className="flex flex-col gap-3 bg-gradient-to-r from-surface to-charcoal p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">
                      <Sparkles className="h-2.5 w-2.5" />
                      Featured Set
                    </span>
                    <h3 className="font-display text-base font-bold text-ivory sm:text-lg">
                      {featuredVideo.title}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {featuredVideo.description}
                  </p>
                </div>

                {isSafeExternalUrl(featuredVideo.video_url) ? (
                  <a
                    href={featuredVideo.video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-accent/40 bg-surface px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-ivory shadow transition hover:bg-accent hover:text-charcoal"
                  >
                    <span>Watch on YouTube</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>
            </div>
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}

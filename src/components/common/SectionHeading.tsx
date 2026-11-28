import type { ReactNode } from 'react';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  action?: ReactNode;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  action,
}: SectionHeadingProps) {
  const isCentered = align === 'center';

  return (
    <div
      className={`mb-6 flex flex-col gap-3 sm:mb-8 ${
        isCentered
          ? 'items-center text-center'
          : 'md:flex-row md:items-end md:justify-between'
      }`}
    >
      <div className={isCentered ? 'max-w-2xl' : 'max-w-2xl'}>
        <div
          className={`mb-2.5 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-accent ${
            isCentered ? 'justify-center' : ''
          }`}
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
          </span>
          <span>{eyebrow}</span>
        </div>

        <h2 className="font-display text-2xl font-black leading-[1.12] tracking-tight text-ivory sm:text-3xl lg:text-[2.25rem]">
          {title}
        </h2>

        {subtitle ? (
          <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm sm:leading-6">
            {subtitle}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

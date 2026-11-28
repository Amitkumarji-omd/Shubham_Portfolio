import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    'bg-gradient-to-r from-accent to-[#FF7A45] text-charcoal font-bold uppercase tracking-wider text-xs sm:text-sm hover:shadow-[0_0_25px_rgba(255,90,31,0.5)] active:scale-[0.98] border border-accent/70 shadow-md',
  secondary:
    'border border-borderSubtle bg-surface/90 text-ivory font-bold uppercase tracking-wider text-xs sm:text-sm hover:border-accent hover:bg-[#252525] hover:text-accent active:scale-[0.98]',
  ghost:
    'text-ivory hover:text-accent hover:bg-surface/60 font-semibold text-xs sm:text-sm',
};

const BASE_CLASSES =
  'inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-full px-6 py-3 transition-all duration-300 disabled:pointer-events-none disabled:opacity-50';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

interface AnchorButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: Variant;
  children: ReactNode;
}

export function AnchorButton({
  variant = 'primary',
  className = '',
  children,
  ...props
}: AnchorButtonProps) {
  return (
    <a
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </a>
  );
}

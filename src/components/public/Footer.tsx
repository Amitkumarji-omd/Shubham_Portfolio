import { Link } from 'react-router-dom';
import { Mic2 } from 'lucide-react';
import { PUBLIC_NAV_ITEMS } from './Navbar';

interface FooterProps {
  siteTitle: string;
  footerText: string;
  tagline?: string;
}

export function Footer({ siteTitle, footerText, tagline }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-borderSubtle bg-charcoal py-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-borderSubtle bg-surface text-accent">
              <Mic2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-ivory">
                {siteTitle}
              </p>
              <p className="text-xs text-muted">
                {tagline || 'Stand-Up Comedian & Content Creator'}
              </p>
            </div>
          </div>

          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted sm:text-sm">
            {PUBLIC_NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  className="transition hover:text-accent"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-borderSubtle pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {footerText}
          </p>
          <Link
            to="/admin/login"
            className="text-muted/70 transition hover:text-ivory"
          >
            Owner Login
          </Link>
        </div>
      </div>
    </footer>
  );
}

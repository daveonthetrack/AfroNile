'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SOCIAL_LINKS } from '@/modules/live/constants';
import { site } from '@/lib/site';

const links = [
  ['About', '/artist'],
  ['Music', '/music'],
  ['Live shows', '/tour'],
  ['Shop', '/shop'],
  ['News', '/news'],
  ['Booking & contact', '/contact'],
];
export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin') || pathname === '/live/screen') return null;
  return (
    <footer className="site-footer" data-live-room={pathname === '/live' ? 'true' : undefined}>
      <div className="site-container grid gap-10 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="font-[family-name:var(--font-display)] text-3xl leading-tight">
            African Root.
            <br />
            <em className="text-[#f2b26b]">A global groove.</em>
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Made with soul in the DMV — Ethiopian heritage, Afrobeat, funk, soul and jazz.
          </p>
        </div>
        <nav aria-label="Footer navigation" className="grid content-start gap-2 text-sm">
          <p className="footer-label mb-2">Explore</p>
          {links.map(([label, href]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="space-y-3 text-sm">
          <p className="eyebrow">Stay connected</p>
          <a className="block break-all" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          {SOCIAL_LINKS.map((link) => (
            <a
              className="block"
              key={link.name}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {link.name} ↗
            </a>
          ))}
          <Link className="block" href="/live">
            Support AfroNile ↗
          </Link>
        </div>
      </div>
      <Link href="/" className="footer-giant" aria-label="AfroNile home">
        AFRONILE
      </Link>
      <div className="site-container flex flex-wrap justify-between gap-5 border-t border-white/10 py-6 text-xs text-muted-foreground">
        <p>© {new Date().getUTCFullYear()} AfroNile</p>
        <nav aria-label="Policies" className="flex flex-wrap gap-5">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/shipping-returns">Shipping & refunds</Link>
        </nav>
      </div>
    </footer>
  );
}

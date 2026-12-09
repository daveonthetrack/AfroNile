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
  ['Ethiopian music guide', '/ethiopian-music'],
  ['East African music guide', '/east-african-music'],
  ['Booking & contact', '/contact'],
];
export function SiteFooter() {
  const pathname = usePathname();
  // The live room is a focused, single-task screen: no footer.
  if (pathname.startsWith('/admin') || pathname === '/live' || pathname === '/live/screen')
    return null;
  return (
    <footer className="site-footer" data-live-room={pathname === '/live' ? 'true' : undefined}>
      <div className="site-container grid gap-12 pt-16 pb-12 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Link href="/" className="footer-brand" aria-label="AfroNile home">
            AfroNile{' '}
            <span lang="am" className="block text-[0.35em] font-light text-[var(--text-3)]">
              አፍሮናይል
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[var(--text-2)]">
            African Root. A global groove. East African heritage, Afrobeat, funk, soul and jazz —
            made in the DMV.
          </p>
        </div>
        <nav aria-label="Footer navigation" className="grid content-start gap-2.5 text-sm">
          <p className="footer-label">Explore</p>
          {links.map(([label, href]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="grid content-start gap-2.5 text-sm">
          <p className="footer-label">Stay connected</p>
          <a className="break-all" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          {SOCIAL_LINKS.map((link) => (
            <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer">
              {link.name}
            </a>
          ))}
          <Link href="/live">Support AfroNile</Link>
        </div>
      </div>
      <div className="site-container flex flex-wrap justify-between gap-5 py-6 text-xs text-[var(--text-3)]">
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

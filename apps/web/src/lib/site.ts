import type { Metadata } from 'next';

export const site = {
  url: 'https://afronile.live',
  name: 'AfroNile',
  email: 'theafronile@gmail.com',
  tagline: 'African Root. Global Grooves.',
  description:
    'African Root. Global Grooves. AfroNile is an East African artist project from the Washington, DC area, blending Ethio-jazz, Afrobeat, funk and soul.',
  image: '/Hero.jpg',
  logo: '/Logo_transparent.png',
};

/** Builds a page's metadata. Titles get " | AfroNile" unless `absoluteTitle` is set. */
export function pageMetadata(
  title: string,
  description: string,
  path: string,
  opts: {
    absoluteTitle?: boolean;
    image?: string;
    type?: 'website' | 'article' | 'music.song';
  } = {},
): Metadata {
  const fullTitle = opts.absoluteTitle ? title : `${title} | AfroNile`;
  const image = opts.image ?? site.image;
  return {
    title: fullTitle,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: site.name,
      type: opts.type === 'article' ? 'article' : 'website',
      images: [{ url: image, alt: 'AfroNile — THE NEW WAVE' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image],
    },
  };
}

/** Joins title parts with " | ", dropping trailing parts until it fits in `max` characters. */
export function fitTitle(parts: string[], max = 60): string {
  for (let n = parts.length; n > 0; n--) {
    const t = parts.slice(0, n).join(' | ');
    if (t.length <= max) return t;
  }
  return parts[0].slice(0, max - 1).trimEnd() + '…';
}

/** Trims text to `max` characters at a word boundary. */
export function fitDescription(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '') + '…';
}

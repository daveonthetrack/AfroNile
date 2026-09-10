import type { Metadata } from 'next';

export const site = {
  url: 'https://afronile.live',
  name: 'AfroNile',
  email: 'theafronile@gmail.com',
  description:
    'Ethiopian roots. A global groove. AfroNile brings Afrobeat, funk, soul and jazz together from the Washington, DC area.',
};

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title: `${title} | AfroNile`,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | AfroNile`,
      description,
      url: path,
      type: 'website',
      images: [{ url: '/Hero.jpg', alt: 'AfroNile — The New Wave' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | AfroNile`,
      description,
      images: ['/Hero.jpg'],
    },
  };
}

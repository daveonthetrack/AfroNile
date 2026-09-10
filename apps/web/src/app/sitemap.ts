import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://afronile.live';

  const routes = [
    '',
    '/artist',
    '/music',
    '/tour',
    '/shop',
    '/news',
    '/live',
    '/contact',
    '/privacy',
    '/terms',
    '/shipping-returns',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === '/news' || route === '/tour' ? 'daily' : 'weekly',
    priority: route === '' ? 1.0 : route === '/tour' || route === '/shop' ? 0.9 : 0.8,
  }));
}

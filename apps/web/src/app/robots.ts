import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/', // Private transaction APIs
        '/admin',
        '/orders',
        '/tickets',
        '/checkout',
        '/login',
        '/signup', // Admin control dashboards
        '/verify',
        '/live/screen', // Private staff gate-check dashboard
      ],
    },
    sitemap: 'https://afronile.live/sitemap.xml',
  };
}

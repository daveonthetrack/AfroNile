import { MetadataRoute } from 'next';
import { prisma } from '@repo/database';
import { site } from '@/lib/site';
import { trackSlug } from '@/lib/tracks';
import { logger } from '@/lib/logger';

// Rebuilt at most once an hour, so new songs and posts show up without a deploy.
export const revalidate = 3600;

type Entry = MetadataRoute.Sitemap[number];

const staticRoutes: {
  path: string;
  priority: number;
  changeFrequency: NonNullable<Entry['changeFrequency']>;
}[] = [
  { path: '', priority: 1.0, changeFrequency: 'weekly' },
  { path: '/music', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/tour', priority: 0.9, changeFrequency: 'daily' },
  { path: '/shop', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/artist', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/ethiopian-music', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/east-african-music', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/news', priority: 0.7, changeFrequency: 'daily' },
  { path: '/contact', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/live', priority: 0.4, changeFrequency: 'monthly' },
  { path: '/privacy', priority: 0.2, changeFrequency: 'yearly' },
  { path: '/terms', priority: 0.2, changeFrequency: 'yearly' },
  { path: '/shipping-returns', priority: 0.2, changeFrequency: 'yearly' },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${site.url}${r.path}`,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  // Songs and posts come from the database. If it is unreachable, still serve the static pages.
  try {
    const [songs, posts] = await Promise.all([
      prisma.song.findMany({
        where: { album: { artist: { slug: 'afronile' } } },
        select: { title: true },
      }),
      prisma.contentPost.findMany({
        where: { publishedAt: { lte: new Date() } },
        select: { slug: true, publishedAt: true },
      }),
    ]);

    const trackSlugs = new Set(songs.map((s) => trackSlug(s.title)));
    for (const slug of trackSlugs) {
      entries.push({
        url: `${site.url}/music/${slug}`,
        changeFrequency: 'monthly',
        priority: 0.7,
      });
    }
    for (const post of posts) {
      entries.push({
        url: `${site.url}/news/${encodeURIComponent(post.slug)}`,
        lastModified: post.publishedAt,
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    }
  } catch (error) {
    logger.error('Sitemap could not load songs and posts', { error });
  }

  return entries;
}

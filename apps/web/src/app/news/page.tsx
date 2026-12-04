import { pageMetadata } from '@/lib/site';
import { EditorialHeader } from '@/components/shared/editorial-header';
import React from 'react';
import { Newspaper, Calendar, ArrowRight } from 'lucide-react';
import { prisma } from '@repo/database';
import Link from 'next/link';
import { sanitizeHtml } from '@/lib/sanitize';

export const revalidate = 60; // Cache news pages for 60 seconds

export default async function NewsPage() {
  // Query content posts from the database
  const posts = await prisma.contentPost.findMany({
    where: { publishedAt: { lte: new Date() } },
    orderBy: { publishedAt: 'desc' },
  });

  if (posts.length === 0) {
    return (
      <div className="news-page">
        <EditorialHeader
          eyebrow="The AfroNile journal"
          title="Notes from"
          accent="our world."
          description="New releases, live moments and the stories in between."
        />
        <div className="an-empty an-empty--center">
          <Newspaper className="h-8 w-8" />
          <p className="an-empty__title">No articles yet.</p>
          <p>Check back for The New Wave tour announcements and new releases.</p>
        </div>
      </div>
    );
  }

  const activePosts = posts.map((p) => ({
    id: p.id,
    title: p.title,
    type: p.type,
    publishedAt: p.publishedAt,
    bodyHtml: p.bodyHtml,
    slug: p.slug,
  }));

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="news-page">
      <EditorialHeader
        eyebrow="The AfroNile journal"
        title="Notes from"
        accent="our world."
        description="New releases, live moments and the stories in between."
      />

      <div className="news-grid">
        {activePosts.map((post) => (
          <article key={post.id} className="news-card">
            <p className="news-card__date">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(post.publishedAt)}
            </p>
            <h2>
              <Link href={`/news/${post.slug}`}>{post.title}</Link>
            </h2>
            <div
              className="news-card__excerpt"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.bodyHtml) }}
            />
            <Link href={`/news/${post.slug}`} className="an-link" tabIndex={-1} aria-hidden="true">
              Read article <ArrowRight className="h-4 w-4" />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}

export const metadata = pageMetadata(
  'News',
  'The latest music, show announcements and stories from AfroNile.',
  '/news',
);

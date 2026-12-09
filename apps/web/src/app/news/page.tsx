import { pageMetadata } from '@/lib/site';
import { EditorialHeader } from '@/components/shared/editorial-header';
import React from 'react';
import { Newspaper, Calendar, ArrowRight, ArrowUpRight } from 'lucide-react';
import { prisma } from '@repo/database';
import Link from 'next/link';
import { sanitizeHtml } from '@/lib/sanitize';
import { PRESS, type PressItem } from '@/lib/press';

const formatPressDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });

/** Newest first; undated items (profiles) last. */
const pressItems: PressItem[] = [...PRESS].sort((a, b) =>
  (b.date ?? '').localeCompare(a.date ?? ''),
);

function PressSection() {
  return (
    <section className="press" aria-labelledby="press-heading">
      <header className="an-head">
        <h2 className="tt" id="press-heading">
          <span className="tt__small">In the</span>
          <span className="tt__big">Press</span>
        </h2>
        <p className="an-head__aside">
          Coverage of Dave On The Track and Selamino from around the world. Each story opens on the
          original site.
        </p>
      </header>
      <div className="news-grid">
        {pressItems.map((item) => (
          <article key={item.url} className="news-card news-card--press">
            <p className="news-card__date">
              <Calendar className="h-3.5 w-3.5" />
              {item.date ? formatPressDate(item.date) : item.kind}
            </p>
            <p className="press__meta">
              <span className="press__outlet">{item.outlet}</span>
              <span className="press__artist">{item.artist}</span>
            </p>
            <h3>
              <a href={item.url} target="_blank" rel="noopener noreferrer">
                {item.headline}
              </a>
            </h3>
            <p className="news-card__excerpt">{item.summary}</p>
            <span className="an-link" aria-hidden="true">
              Read on {item.outlet} <ArrowUpRight className="h-4 w-4" />
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}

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
          title="Band"
          accent="News"
        />
        <div className="an-empty an-empty--center">
          <Newspaper className="h-8 w-8" />
          <p className="an-empty__title">No articles yet.</p>
          <p>Check back for The New Wave tour announcements and new releases.</p>
        </div>
        <PressSection />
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
        title="Band"
        accent="News"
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

      <PressSection />
    </div>
  );
}

export const metadata = pageMetadata(
  'News',
  'The latest music, show announcements and stories from AfroNile.',
  '/news',
);

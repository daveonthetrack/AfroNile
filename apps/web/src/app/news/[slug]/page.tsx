import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@repo/database';
import { Calendar, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { sanitizeHtml } from '@/lib/sanitize';
import { fitDescription, fitTitle, pageMetadata } from '@/lib/site';
import { articleSchema, breadcrumbSchema } from '@/lib/structured-data';
import { JsonLd } from '@/components/shared/json-ld';
import { NextSteps } from '@/components/shared/next-steps';

/** Plain-text summary of a post, for the meta description and schema. */
function summarise(html: string): string {
  const text = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+([,.;:!?])/g, '$1');
  return fitDescription(text);
}

export const revalidate = 60; // Cache news articles for 60 seconds

interface NewsDetailPageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: NewsDetailPageProps): Promise<Metadata> {
  const post = await prisma.contentPost.findFirst({
    where: { slug: params.slug, publishedAt: { lte: new Date() } },
  });

  if (!post) {
    return {
      title: 'Post Not Found | AfroNile',
    };
  }

  return pageMetadata(
    fitTitle([post.title, 'AfroNile']),
    summarise(post.bodyHtml) || post.title,
    `/news/${encodeURIComponent(post.slug)}`,
    { absoluteTitle: true, type: 'article' },
  );
}

export default async function NewsDetailPage({ params }: NewsDetailPageProps) {
  const post = await prisma.contentPost.findFirst({
    where: { slug: params.slug, publishedAt: { lte: new Date() } },
  });

  if (!post) {
    notFound();
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="article">
      <JsonLd
        data={[
          articleSchema({
            title: post.title,
            description: summarise(post.bodyHtml) || post.title,
            path: `/news/${encodeURIComponent(post.slug)}`,
            datePublished: post.publishedAt,
            type: post.type.toLowerCase() === 'news' ? 'NewsArticle' : 'Article',
          }),
          breadcrumbSchema([
            { name: 'News', path: '/news' },
            { name: post.title, path: `/news/${encodeURIComponent(post.slug)}` },
          ]),
        ]}
      />
      <Link href="/news" className="an-link an-link--back">
        <ArrowLeft className="h-4 w-4" />
        All news
      </Link>

      <article>
        <p className="article__meta">
          <span className="capitalize">{post.type.toLowerCase()}</span>
          <span aria-hidden="true">·</span>
          <Calendar className="h-3.5 w-3.5" />
          {formatDate(post.publishedAt)}
        </p>
        <h1>{post.title}</h1>
        <div
          className="article__body"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.bodyHtml) }}
        />
      </article>

      <NextSteps />
    </div>
  );
}

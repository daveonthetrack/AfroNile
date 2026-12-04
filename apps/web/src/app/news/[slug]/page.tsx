import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@repo/database';
import { Calendar, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { sanitizeHtml } from '@/lib/sanitize';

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

  return {
    title: `${post.title} | AfroNile News`,
    description: post.title,
    alternates: { canonical: `/news/${encodeURIComponent(post.slug)}` },
  };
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
    </div>
  );
}

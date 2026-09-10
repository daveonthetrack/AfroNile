import { pageMetadata } from '@/lib/site';
import React from 'react';
import { prisma } from '@repo/database';
import { MusicClient } from './music-client';

export const revalidate = 300;

export default async function MusicPage() {
  // 1. Fetch artist details
  const artist = await prisma.artist.findFirst({
    where: { slug: 'afronile' },
  });

  if (!artist) {
    return (
      <div className="text-center py-12 text-zinc-500">
        The music catalog is being prepared. Please check back soon.
      </div>
    );
  }

  // 3. Fetch albums & tracklists
  const albums = await prisma.album.findMany({
    where: { artistId: artist.id },
    include: {
      songs: {
        orderBy: { trackNumber: 'asc' },
      },
    },
  });

  return (
    <MusicClient
      artistName={artist.stageName}
      albums={albums.map((a) => ({
        id: a.id,
        title: a.title,
        coverImageUrl: a.coverImageUrl,
        priceCents: a.priceCents,
        songs: a.songs.map((s) => ({
          id: s.id,
          title: s.title,
          trackNumber: s.trackNumber,
          audioUrl: s.audioUrl,
          durationSeconds: s.durationSeconds,
        })),
      }))}
    />
  );
}

export const metadata = pageMetadata(
  'Music',
  'Listen to AfroNile\u2019s albums and discover Ethiopian roots, Afrobeat, funk, soul and jazz.',
  '/music',
);

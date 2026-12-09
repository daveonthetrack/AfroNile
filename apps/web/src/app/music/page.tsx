import { pageMetadata } from '@/lib/site';
import React from 'react';
import { prisma } from '@repo/database';
import { MusicClient } from './music-client';
import { JsonLd } from '@/components/shared/json-ld';
import { albumSchema } from '@/lib/structured-data';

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
    <>
      <JsonLd data={albums.map((a) => albumSchema(a))} />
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
    </>
  );
}

export const metadata = pageMetadata(
  'THE NEW WAVE by AfroNile | Album & Tracklist',
  'Stream THE NEW WAVE free: ten tracks of East African groove with Mickey Hasset, Befi Yad, Ben, Liya and Nhatty Man. Hear every song.',
  '/music',
  { absoluteTitle: true },
);

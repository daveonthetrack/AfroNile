import { pageMetadata } from '@/lib/site';
import React from 'react';
import { prisma } from '@repo/database';
import { ArtistClient } from './artist-client';

export const revalidate = 300;

export default async function ArtistDocPage() {
  const artist = await prisma.artist.findFirst({
    where: { slug: 'afronile' },
  });

  if (!artist) {
    return (
      <div className="text-center py-12 text-zinc-500 font-mono">
        The artist profile is being prepared. Please check back soon.
      </div>
    );
  }

  return (
    <ArtistClient
      artist={{
        id: artist.id,
        stageName: artist.stageName,
        bio: artist.bio,
        socialLinks: (artist.socialLinks as Record<string, string>) ?? null,
      }}
    />
  );
}

export const metadata = pageMetadata(
  'About AfroNile | East African Roots, Global Grooves',
  'Meet AfroNile, an East African artist project from the DC area. The story, the roots and the people behind the new album THE NEW WAVE.',
  '/artist',
  { absoluteTitle: true },
);

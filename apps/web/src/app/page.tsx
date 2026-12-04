import React from 'react';
import { prisma } from '@repo/database';
import { HomeClient } from './home-client';

// Cached and refreshed every minute (admin edits revalidate immediately).
// Checkout re-checks stock atomically, so a briefly stale count is safe.
export const revalidate = 60;

export default async function HomePage() {
  // 1. Fetch artist details
  const artist = await prisma.artist.findFirst({
    where: { slug: 'afronile' },
  });

  if (!artist) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center text-center space-y-4">
        <div className="h-12 w-12 rounded-full border border-dashed border-zinc-700 flex items-center justify-center">
          <span className="text-zinc-500 font-mono">?</span>
        </div>
        <h2 className="text-xl font-bold text-white">The music is on its way</h2>
        <p className="text-sm text-zinc-500 max-w-sm">
          AfroNile’s artist profile is being prepared. Please check back soon.
        </p>
      </div>
    );
  }

  // 2. Albums, upcoming events and catalog products, fetched in parallel
  const [albums, events, products] = await Promise.all([
    prisma.album.findMany({
      where: { artistId: artist.id },
      orderBy: { releaseDate: 'desc' },
      include: {
        songs: {
          orderBy: { trackNumber: 'asc' },
        },
      },
    }),
    prisma.event.findMany({
      where: { artistId: artist.id, eventDate: { gte: new Date() } },
      orderBy: { eventDate: 'asc' },
    }),
    prisma.product.findMany({
      orderBy: { priceCents: 'asc' },
    }),
  ]);

  return (
    <HomeClient
      artist={{
        id: artist.id,
        stageName: artist.stageName,
        bio: artist.bio,
        socialLinks: artist.socialLinks,
      }}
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
      events={events.map((e) => ({
        id: e.id,
        title: e.title,
        venueName: e.venueName,
        venueAddress: e.venueAddress,
        eventDate: e.eventDate,
      }))}
      products={products.map((p) => ({
        id: p.id,
        type: p.type,
        title: p.title,
        priceCents: p.priceCents,
        sku: p.sku,
        stockQuantity: p.stockQuantity,
        imageUrl: p.imageUrl,
      }))}
    />
  );
}

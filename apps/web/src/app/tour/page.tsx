import { pageMetadata } from '@/lib/site';
import React from 'react';
import { prisma } from '@repo/database';
import { TourClient } from './tour-client';

export const revalidate = 60;

export default async function TourPage() {
  // Events and their ticket products, fetched in parallel
  const [events, ticketProducts] = await Promise.all([
    prisma.event.findMany({
      where: { eventDate: { gte: new Date() } },
      orderBy: { eventDate: 'asc' },
    }),
    prisma.product.findMany({
      where: { type: 'TICKET_DIGITAL' },
    }),
  ]);

  return (
    <TourClient
      events={events.map((e) => ({
        id: e.id,
        title: e.title,
        venueName: e.venueName,
        venueAddress: e.venueAddress,
        eventDate: e.eventDate,
      }))}
      ticketProducts={ticketProducts.map((p) => ({
        id: p.id,
        priceCents: p.priceCents,
        sku: p.sku,
        stockQuantity: p.stockQuantity,
      }))}
    />
  );
}

export const metadata = pageMetadata(
  'Live Shows',
  'Upcoming AfroNile performances, venues and ticket availability.',
  '/tour',
);

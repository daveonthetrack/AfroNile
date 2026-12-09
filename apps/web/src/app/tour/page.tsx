import { pageMetadata } from '@/lib/site';
import React from 'react';
import { prisma } from '@repo/database';
import { TourClient } from './tour-client';
import { JsonLd } from '@/components/shared/json-ld';
import { eventSchema } from '@/lib/structured-data';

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

  const schemas = events.map((e) =>
    eventSchema(
      e,
      ticketProducts.find((p) => p.sku === `TICKET_${e.id}`),
    ),
  );

  return (
    <>
      {schemas.length > 0 && <JsonLd data={schemas} />}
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
    </>
  );
}

export const metadata = pageMetadata(
  'AfroNile Tour Dates & Tickets | Live in DC and Beyond',
  'See AfroNile live. Dates, venues and tickets for THE NEW WAVE shows in Washington DC, Arlington and beyond. Come for the groove, stay for the night.',
  '/tour',
  { absoluteTitle: true },
);

'use client';
import { EditorialHeader } from '@/components/shared/editorial-header';
import Link from 'next/link';

import React from 'react';
import { EventRow, TicketStatus } from '../../modules/commerce/components/event-row';
import { useCartStore } from '../../modules/commerce/hooks/useCartStore';

export interface TourClientProps {
  events: {
    id: string;
    title: string;
    venueName: string;
    venueAddress: string;
    eventDate: Date | string;
  }[];
  ticketProducts: {
    id: string;
    priceCents: number;
    sku: string;
    stockQuantity: number;
  }[];
}

export function TourClient({ events, ticketProducts }: TourClientProps) {
  const { addItem } = useCartStore();

  const handleAddTicketToCart = (
    event: (typeof events)[number],
    product: (typeof ticketProducts)[number],
  ) => {
    addItem({
      id: product.id,
      title: `${event.title} (Digital Ticket)`,
      priceCents: product.priceCents,
      sku: product.sku,
      type: 'TICKET_DIGITAL',
    });
  };

  return (
    <div className="tour-page">
      <EditorialHeader
        eyebrow="AfroNile / Live dates"
        title="Live"
        accent="Dates"
      />
      <div className="an-events">
        {events.length === 0 ? (
          <div className="an-empty">
            <p className="an-empty__title">New dates soon.</p>
            <p>
              No shows on the calendar right now. Follow AfroNile for the next announcement — or{' '}
              <Link href="/contact">bring the band to your stage</Link>.
            </p>
          </div>
        ) : (
          events.map((event) => {
            const ticketProd = ticketProducts.find((p) => p.sku === `TICKET_${event.id}`);
            const status: TicketStatus = !ticketProd
              ? 'NOT_ON_SALE'
              : ticketProd.stockQuantity === 0
                ? 'SOLD_OUT'
                : ticketProd.stockQuantity < 15
                  ? 'LOW_STOCK'
                  : 'AVAILABLE';

            return (
              <EventRow
                key={event.id}
                id={event.id}
                title={event.title}
                venueName={event.venueName}
                venueAddress={event.venueAddress}
                eventDate={event.eventDate}
                priceCents={ticketProd?.priceCents ?? null}
                ticketStatus={status}
                stockLeft={ticketProd?.stockQuantity ?? 0}
                onBuyTickets={() => {
                  if (ticketProd) handleAddTicketToCart(event, ticketProd);
                }}
              />
            );
          })
        )}
      </div>

      <div className="an-cta an-cta--compact">
        <div>
          <p className="an-eyebrow">Booking</p>
          <h2 className="tt">
            <span className="tt__small">Bring AfroNile to</span>
            <span className="tt__big">Your city</span>
          </h2>
        </div>
        <Link className="an-btn an-btn--light" href="/contact">
          Booking inquiries
        </Link>
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import { Calendar, MapPin, AlertCircle } from 'lucide-react';
import { cn } from '../../../lib/utils';

export type TicketStatus = 'AVAILABLE' | 'LOW_STOCK' | 'SOLD_OUT' | 'NOT_ON_SALE';

export interface EventRowProps {
  id: string;
  title: string;
  venueName: string;
  venueAddress: string;
  eventDate: Date | string;
  priceCents: number | null;
  ticketStatus: TicketStatus;
  stockLeft?: number;
  onBuyTickets?: (eventId: string) => void;
}

export function EventRow({
  id,
  title,
  venueName,
  venueAddress,
  eventDate,
  priceCents,
  ticketStatus,
  stockLeft,
  onBuyTickets,
}: EventRowProps) {
  const parsedDate = typeof eventDate === 'string' ? new Date(eventDate) : eventDate;

  // Use fixed locale + UTC so SSR and client HTML always match (avoids React #418/#425).
  const day = parsedDate.getUTCDate().toString().padStart(2, '0');
  const month = parsedDate
    .toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })
    .toUpperCase();
  const year = parsedDate.getUTCFullYear();
  const time = parsedDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  });
  const formattedPrice =
    priceCents === null
      ? 'To be announced'
      : (priceCents / 100).toLocaleString('en-US', {
          style: 'currency',
          currency: 'USD',
        });

  const isDisabled = ticketStatus === 'SOLD_OUT' || ticketStatus === 'NOT_ON_SALE';

  return (
    <article className="event-row">
      <div className="event-row__date" aria-hidden="true">
        <span>{month}</span>
        <strong>{day}</strong>
      </div>

      <div className="event-row__body">
        <h3>{title}</h3>
        <p className="event-row__meta">
          <span>
            <MapPin className="h-3.5 w-3.5" />
            {venueName}, {venueAddress}
          </span>
          <span>
            <Calendar className="h-3.5 w-3.5" />
            {month.charAt(0) + month.slice(1).toLowerCase()} {Number(day)}, {year} · {time} UTC
          </span>
        </p>
      </div>

      <div className="event-row__action">
        <div className="event-row__price">
          <span>{formattedPrice}</span>
          {ticketStatus === 'LOW_STOCK' && (
            <em>
              <AlertCircle className="h-3 w-3" /> {stockLeft ?? 0} left
            </em>
          )}
        </div>
        <button
          type="button"
          onClick={() => onBuyTickets?.(id)}
          disabled={isDisabled}
          className={cn('an-btn an-btn--sm', isDisabled ? 'an-btn--muted' : 'an-btn--primary')}
        >
          {ticketStatus === 'AVAILABLE' && 'Get tickets'}
          {ticketStatus === 'LOW_STOCK' && 'Get tickets'}
          {ticketStatus === 'SOLD_OUT' && 'Sold out'}
          {ticketStatus === 'NOT_ON_SALE' && 'Not on sale'}
        </button>
      </div>
    </article>
  );
}

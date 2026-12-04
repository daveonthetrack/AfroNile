'use client';

import React from 'react';
import { AlertCircle, ArrowRight } from 'lucide-react';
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

/** Pull a short city label out of a free-text address ("…, Washington, DC" → "Washington"). */
function cityFrom(address: string) {
  const parts = address
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 3) return parts[parts.length - 2];
  if (parts.length === 2) return parts[0].replace(/^\d+\s+/, '');
  return parts[0] ?? '';
}

/**
 * Ticket card: terracotta top half (AfroNile @ venue), cut-out notches and a dashed
 * tear line, then a dark stub with date, time, price and the one action.
 */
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
  const weekday = parsedDate
    .toLocaleString('en-US', { weekday: 'short', timeZone: 'UTC' })
    .toUpperCase();
  const year = parsedDate.getUTCFullYear();
  const time = parsedDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  });
  const formattedPrice =
    priceCents === null
      ? 'TBA'
      : (priceCents / 100).toLocaleString('en-US', {
          style: 'currency',
          currency: 'USD',
          maximumFractionDigits: priceCents % 100 === 0 ? 0 : 2,
        });

  const isDisabled = ticketStatus === 'SOLD_OUT' || ticketStatus === 'NOT_ON_SALE';
  const city = cityFrom(venueAddress) || venueName;

  return (
    <article className="ticket" aria-label={`${title} — ${month} ${Number(day)}, ${year}`}>
      <div className="ticket__top">
        <div className="ticket__row">
          <span>
            {weekday} · {month} {Number(day)}
          </span>
          {ticketStatus === 'LOW_STOCK' && (
            <span className="ticket__flag ticket__flag--warn">
              <AlertCircle className="h-3 w-3" /> {stockLeft ?? 0} left
            </span>
          )}
          {ticketStatus === 'SOLD_OUT' && (
            <span className="ticket__flag ticket__flag--off">Sold out</span>
          )}
          {ticketStatus === 'AVAILABLE' && <span className="ticket__flag">On sale</span>}
        </div>

        <div className="ticket__match">
          <div className="ticket__side">
            <strong>AfroNile</strong>
            <small>Live band</small>
          </div>
          <span className="ticket__vs" aria-hidden="true">
            @
          </span>
          <div className="ticket__side ticket__side--right">
            <strong>{city}</strong>
            <small>{venueName}</small>
          </div>
        </div>

        <h3 className="ticket__title">{title}</h3>
      </div>

      <div className="ticket__tear" aria-hidden="true" />

      <div className="ticket__stub">
        <div className="ticket__field">
          <span>Date</span>
          <strong>
            {month} {day}
          </strong>
        </div>
        <div className="ticket__field">
          <span>Doors (UTC)</span>
          <strong>{time}</strong>
        </div>
        <div className="ticket__field">
          <span>Price</span>
          <strong>{formattedPrice}</strong>
        </div>
        <button
          type="button"
          onClick={() => onBuyTickets?.(id)}
          disabled={isDisabled}
          className={cn('an-btn an-btn--block', isDisabled ? 'an-btn--muted' : 'an-btn--primary')}
        >
          {ticketStatus === 'AVAILABLE' && 'Get tickets'}
          {ticketStatus === 'LOW_STOCK' && 'Get tickets'}
          {ticketStatus === 'SOLD_OUT' && 'Sold out'}
          {ticketStatus === 'NOT_ON_SALE' && 'Not on sale yet'}
          {!isDisabled && <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
    </article>
  );
}

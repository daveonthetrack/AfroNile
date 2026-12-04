'use client';

import React, { useState } from 'react';
import { Play, Pause, Plus, Disc, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Countdown } from '../components/shared/countdown';
import { EventRow, TicketStatus } from '../modules/commerce/components/event-row';
import { cn } from '../lib/utils';
import { useAudioStore, Track } from '../modules/audio/hooks/useAudioStore';
import { useCartStore } from '../modules/commerce/hooks/useCartStore';
import Image from 'next/image';
import type { Prisma } from '@repo/database';
import { site } from '@/lib/site';
import Link from 'next/link';
import { resolveProductImageUrl } from '../lib/product-image';
import {
  ProductDetailModal,
  type ShopProduct,
} from '../modules/commerce/components/product-detail-modal';

export interface HomeClientProps {
  artist: {
    id: string;
    stageName: string;
    bio: string | null;
    socialLinks: Prisma.JsonValue;
  };
  albums: {
    id: string;
    title: string;
    coverImageUrl: string;
    priceCents: number;
    songs: {
      id: string;
      title: string;
      trackNumber: number;
      audioUrl: string;
      durationSeconds: number;
    }[];
  }[];
  events: {
    id: string;
    title: string;
    venueName: string;
    venueAddress: string;
    eventDate: Date | string;
  }[];
  products: {
    id: string;
    type: string;
    title: string;
    priceCents: number;
    sku: string;
    stockQuantity: number;
    imageUrl: string | null;
  }[];
}

export function HomeClient({ artist, albums, events, products }: HomeClientProps) {
  const { playTrack, playPlaylist, currentTrack, isPlaying, togglePlay } = useAudioStore();
  const { addItem } = useCartStore();
  const [selectedProduct, setSelectedProduct] = useState<ShopProduct | null>(null);
  const [videoStarted, setVideoStarted] = useState(false);

  const merchItems = products.filter((p) => p.type === 'MERCHANDISE');
  const ticketProducts = products.filter((p) => p.type === 'TICKET_DIGITAL');

  const toPlaylist = (album: (typeof albums)[number]): Track[] =>
    album.songs.map((song) => ({
      id: song.id,
      title: song.title,
      artistName: artist.stageName,
      coverImageUrl: album.coverImageUrl,
      audioUrl: song.audioUrl,
      durationSeconds: song.durationSeconds,
    }));

  const isAlbumPlaying = (album: (typeof albums)[number]) =>
    Boolean(isPlaying && album.songs.some((song) => song.id === currentTrack?.id));

  const handleAlbumPlayToggle = (album: (typeof albums)[number]) => {
    const playlist = toPlaylist(album);
    if (playlist.length === 0) return;

    if (isAlbumPlaying(album)) {
      togglePlay();
      return;
    }

    const activeIndex = playlist.findIndex((song) => song.id === currentTrack?.id);
    if (activeIndex >= 0 && currentTrack && !isPlaying) {
      togglePlay();
      return;
    }

    playPlaylist(playlist, activeIndex >= 0 ? activeIndex : 0);
  };

  const handleSongPlayToggle = (
    album: (typeof albums)[number],
    song: (typeof album.songs)[number],
  ) => {
    if (currentTrack?.id === song.id) {
      togglePlay();
      return;
    }
    playTrack({
      id: song.id,
      title: song.title,
      artistName: artist.stageName,
      coverImageUrl: album.coverImageUrl,
      audioUrl: song.audioUrl,
      durationSeconds: song.durationSeconds,
    });
  };

  const handleAddMerchToCart = (item: (typeof merchItems)[number], event?: React.MouseEvent) => {
    event?.stopPropagation();
    addItem({
      id: item.id,
      title: item.title,
      priceCents: item.priceCents,
      sku: item.sku,
      type: 'MERCHANDISE',
    });
  };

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

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });
  };

  const renderProductGraphic = (title: string, imageUrl: string | null) => {
    const src = resolveProductImageUrl(imageUrl, title);

    if (src) {
      return (
        <Image
          width={640}
          height={640}
          unoptimized={!src.startsWith('/')}
          src={src}
          alt={title}
          className="h-full w-full object-contain p-4 transition-transform duration-700 group-hover:scale-105"
        />
      );
    }

    return (
      <div className="product-card__empty">
        <Disc className="h-10 w-10 stroke-[1.25]" />
        <span>AfroNile editions</span>
      </div>
    );
  };

  const featuredAlbum = albums[0];
  const trackCount = albums.reduce((total, album) => total + album.songs.length, 0);
  const featuredIsPlaying = featuredAlbum ? isAlbumPlaying(featuredAlbum) : false;
  const formatDuration = (seconds: number) =>
    `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`;

  const now = Date.now();
  const nextEvent = events.find((e) => new Date(e.eventDate).getTime() > now) ?? null;
  const nextEventCity = nextEvent
    ? (nextEvent.venueAddress
        .split(',')
        .map((p) => p.trim())
        .slice(-2, -1)[0] ?? nextEvent.venueName)
    : null;

  return (
    <div className="an-home">
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="an-hero" aria-labelledby="hero-heading">
        <Image
          src="/Hero.jpg"
          alt="Selamino and Dave On The Track of AfroNile"
          fill
          priority
          sizes="100vw"
          className="an-hero__photo"
        />
        <div className="an-hero__shade" aria-hidden="true" />

        <div className="an-wrap an-hero__body rise-in">
          <Link href="/music" className="an-pill">
            <span className="an-pill__dot">New</span>
            <strong>The New Wave</strong>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <h1 id="hero-heading" className="tt">
            <span className="tt__small">Ethiopian roots ·</span>
            <span className="tt__big">
              Global <span className="is-highlight">groove</span>
            </span>
          </h1>
          <div className="an-hero__actions">
            {featuredAlbum && (
              <button
                type="button"
                className="an-btn an-btn--primary"
                onClick={() => handleAlbumPlayToggle(featuredAlbum)}
              >
                {featuredIsPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="h-4 w-4 fill-current" />
                )}
                {featuredIsPlaying ? 'Pause' : 'Play the album'}
              </button>
            )}
            <Link className="an-btn an-btn--secondary" href="/tour">
              Live dates
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stat tiles: the next show leads, in terracotta ───────── */}
      <div className="an-wrap">
        <div className="an-stats">
          {nextEvent ? (
            <Link href="/tour" className="stat-tile stat-tile--brand rise-in">
              <span className="stat-tile__label">
                Next show · {nextEventCity}
                <ArrowUpRight className="h-4 w-4" />
              </span>
              <Countdown to={nextEvent.eventDate} />
            </Link>
          ) : (
            <a
              href={`mailto:${site.email}?subject=AfroNile%20booking%20inquiry`}
              className="stat-tile stat-tile--brand rise-in"
            >
              <span className="stat-tile__label">
                Booking now <ArrowUpRight className="h-4 w-4" />
              </span>
              <span className="stat-tile__value">Your stage</span>
            </a>
          )}
          <div className="stat-tile rise-in">
            <span className="stat-tile__label">Tracks</span>
            <span className="stat-tile__value">{trackCount}</span>
          </div>
          <div className="stat-tile rise-in">
            <span className="stat-tile__label">Live dates</span>
            <span className="stat-tile__value">{events.length}</span>
          </div>
        </div>
      </div>

      {/* ── Listen ──────────────────────────────────────── */}
      <section id="discography" className="an-section">
        <div className="an-wrap">
          <header className="an-head">
            <div>
              <h2 className="tt">
                <span className="tt__small">Our</span>
                <span className="tt__big">Music</span>
              </h2>
            </div>
            <Link className="an-round" href="/music" aria-label="All music">
              <ArrowRight className="h-5 w-5" />
            </Link>
          </header>

          <div className="an-listen">
            {featuredAlbum && (
              <div className="an-album">
                <div className="an-album__cover">
                  <Image
                    width={720}
                    height={720}
                    sizes="(max-width: 1023px) 90vw, 480px"
                    unoptimized={!featuredAlbum.coverImageUrl.startsWith('/')}
                    src={featuredAlbum.coverImageUrl}
                    alt={`${featuredAlbum.title} album cover`}
                  />
                </div>
                <div className="an-album__meta">
                  <div>
                    <p className="an-eyebrow">Featured release</p>
                    <h3>{featuredAlbum.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAlbumPlayToggle(featuredAlbum)}
                    className="an-play"
                    aria-label={featuredIsPlaying ? 'Pause album' : 'Play album'}
                  >
                    {featuredIsPlaying ? (
                      <Pause className="h-5 w-5 fill-current" />
                    ) : (
                      <Play className="h-5 w-5 fill-current ml-0.5" />
                    )}
                  </button>
                </div>
              </div>
            )}

            <ol className="an-tracks">
              {albums.flatMap((album) =>
                album.songs.map((song) => {
                  const isActive = currentTrack?.id === song.id;
                  const isSongPlaying = isActive && isPlaying;
                  return (
                    <li key={song.id} className={cn('an-track', isActive && 'is-active')}>
                      <button
                        type="button"
                        onClick={() => handleSongPlayToggle(album, song)}
                        aria-label={isSongPlaying ? `Pause ${song.title}` : `Play ${song.title}`}
                      >
                        <span className="an-track__num">
                          {isSongPlaying ? (
                            <span className="an-eq" aria-hidden="true">
                              <i />
                              <i />
                              <i />
                            </span>
                          ) : (
                            <span className="an-track__n">
                              {song.trackNumber.toString().padStart(2, '0')}
                            </span>
                          )}
                        </span>
                        <span className="an-track__title">{song.title}</span>
                        <span className="an-track__time">
                          {formatDuration(song.durationSeconds)}
                        </span>
                        <span className="an-track__go" aria-hidden="true">
                          {isSongPlaying ? (
                            <Pause className="h-4 w-4 fill-current" />
                          ) : (
                            <Play className="h-4 w-4 fill-current ml-0.5" />
                          )}
                        </span>
                      </button>
                    </li>
                  );
                }),
              )}
            </ol>
          </div>
        </div>
      </section>

      {/* ── Live ────────────────────────────────────────── */}
      <section id="live" className="an-section an-section--flush">
        <div className="an-wrap">
          <header className="an-head">
            <h2 className="tt">
              <span className="tt__small">Live</span>
              <span className="tt__big">Dates</span>
            </h2>
            <Link className="an-round" href="/tour" aria-label="All live dates">
              <ArrowRight className="h-5 w-5" />
            </Link>
          </header>

          <div className="an-events">
            {events.length === 0 && (
              <div className="an-empty">
                <p className="an-empty__title">New dates soon</p>
                <p>
                  Follow AfroNile for the next announcement — or{' '}
                  <a href={`mailto:${site.email}?subject=AfroNile%20booking%20inquiry`}>
                    book the band
                  </a>{' '}
                  for your stage.
                </p>
              </div>
            )}
            {events.map((event) => {
              const ticketProd = ticketProducts.find((p) => p.sku === `TICKET_${event.id}`);
              const status: TicketStatus = !ticketProd
                ? 'NOT_ON_SALE'
                : ticketProd.stockQuantity === 0
                  ? 'SOLD_OUT'
                  : ticketProd.stockQuantity < 10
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
            })}
          </div>
        </div>
      </section>

      {/* ── Watch ───────────────────────────────────────── */}
      <section id="watch" className="an-section">
        <div className="an-wrap">
          <header className="an-head">
            <h2 className="tt">
              <span className="tt__small">Watch</span>
              <span className="tt__big">Videos</span>
            </h2>
            <a
              className="an-round"
              href="https://www.youtube.com/watch?v=7GcKyu1B9BQ"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Watch on YouTube"
            >
              <ArrowUpRight className="h-5 w-5" />
            </a>
          </header>
          <div className="an-screen">
            {videoStarted ? (
              <iframe
                src="https://www.youtube-nocookie.com/embed/7GcKyu1B9BQ?rel=0&autoplay=1"
                title="AfroNile — Ayy Fikir (official music video)"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              // Lightweight poster: YouTube's player (~1MB of JS) loads only on click.
              <button
                type="button"
                className="an-screen__poster"
                onClick={() => setVideoStarted(true)}
                aria-label="Play AfroNile — Ayy Fikir (official music video)"
              >
                <Image
                  src="https://i.ytimg.com/vi/7GcKyu1B9BQ/hqdefault.jpg"
                  alt=""
                  fill
                  unoptimized
                  sizes="100vw"
                />
                <span className="an-play an-play--lg">
                  <Play className="h-7 w-7 fill-current ml-1" />
                </span>
              </button>
            )}
          </div>
          <p className="an-caption">Ayy Fikir ft. Dibekulu — official music video</p>
        </div>
      </section>

      {/* ── The duo ─────────────────────────────────────── */}
      <section className="an-section an-section--flush">
        <div className="an-wrap">
          <header className="an-head">
            <h2 className="tt">
              <span className="tt__small">The</span>
              <span className="tt__big">Duo</span>
            </h2>
            <Link className="an-round" href="/artist" aria-label="Read the story">
              <ArrowRight className="h-5 w-5" />
            </Link>
          </header>

          <div className="an-duo">
            <div className="an-duo__text">
              <p className="an-duo__quote">
                Where the Nile meets the groove — heritage handed down, rhythm pushed forward.
              </p>
              <p>
                {artist.bio?.split(/\n\s*\n/)[0] ||
                  'Selamino and Dave On The Track bring Ethiopian musical heritage and modern production into the same room. AfroNile is where their stories meet.'}
              </p>
            </div>
            <figure className="an-portrait">
              <Image
                src="/selamino-biography.jpg"
                alt="Selamino, AfroNile guitarist"
                width={560}
                height={700}
              />
              <figcaption>
                <div>
                  <strong>Selamino</strong>
                  <span>Guitar · Composition</span>
                </div>
              </figcaption>
            </figure>
            <figure className="an-portrait">
              <Image
                src="/dave-on-the-track-biography.jpg"
                alt="Dave On The Track, AfroNile producer"
                width={560}
                height={700}
              />
              <figcaption>
                <div>
                  <strong>Dave On The Track</strong>
                  <span>Production · Keys</span>
                </div>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ── Merch ───────────────────────────────────────── */}
      <section className="an-section">
        <div className="an-wrap">
          <header className="an-head">
            <h2 className="tt">
              <span className="tt__small">Official</span>
              <span className="tt__big">Merch</span>
            </h2>
            <Link className="an-round" href="/shop" aria-label="Visit the shop">
              <ArrowRight className="h-5 w-5" />
            </Link>
          </header>

          <div className="product-grid">
            {merchItems.length === 0 ? (
              <div className="an-empty">No merch listed yet.</div>
            ) : (
              merchItems.map((item) => (
                <article key={item.id} className="product-card">
                  <button
                    type="button"
                    className="product-card__stage"
                    aria-label={`View ${item.title}`}
                    onClick={() => setSelectedProduct(item)}
                  >
                    {renderProductGraphic(item.title, item.imageUrl)}
                    {item.stockQuantity <= 10 && item.stockQuantity > 0 && (
                      <span className="an-tag an-tag--warn">Low stock</span>
                    )}
                    {item.stockQuantity === 0 && <span className="an-tag">Sold out</span>}
                  </button>
                  <div className="product-card__info">
                    <div>
                      <h3>{item.title}</h3>
                      <span className="product-card__price">{formatPrice(item.priceCents)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(event) => handleAddMerchToCart(item, event)}
                      disabled={item.stockQuantity === 0}
                      className="an-add"
                      aria-label={`Add ${item.title} to bag`}
                    >
                      <Plus className="h-5 w-5" strokeWidth={2.5} />
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* ── Booking ─────────────────────────────────────── */}
      <section className="an-section an-section--flush">
        <div className="an-wrap">
          <div className="an-cta">
            <div>
              <p className="an-eyebrow">Festivals · Venues · Private events</p>
              <h2 className="tt">
                <span className="tt__small">Book</span>
                <span className="tt__big">AfroNile</span>
              </h2>
              <p className="an-cta__sub">{site.email}</p>
            </div>
            <a
              className="an-btn an-btn--light"
              href={`mailto:${site.email}?subject=AfroNile%20booking%20inquiry`}
            >
              Book the band <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {selectedProduct && (
        <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { Play, Pause, Plus, Disc } from 'lucide-react';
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
      <div className="flex flex-col items-center justify-center gap-2 p-8 text-zinc-500">
        <Disc className="h-12 w-12 stroke-[1] text-zinc-400" />
        <span className="font-mono text-[9px] tracking-widest text-zinc-500">
          AFRONILE EDITIONS
        </span>
      </div>
    );
  };

  const featuredAlbum = albums[0];
  const trackCount = albums.reduce((total, album) => total + album.songs.length, 0);
  const featuredIsPlaying = featuredAlbum ? isAlbumPlaying(featuredAlbum) : false;
  const formatDuration = (seconds: number) =>
    `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`;

  return (
    <div className="an-home">
      {/* ── Hero: the poster ─────────────────────────────── */}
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
        <p className="an-hero__geez" aria-hidden="true">
          አፍሮናይል
        </p>

        <div className="an-hero__top an-wrap">
          <p className="an-kicker">
            <span className="an-dot" /> New album — <em>The New Wave</em> — out now
          </p>
          <p className="an-kicker an-hide-sm">Washington, DC · Addis Ababa</p>
        </div>

        <div className="an-hero__body an-wrap">
          <p className="an-hero__lede">
            Ethiopian roots.
            <br />
            <em>A global groove.</em>
          </p>
          <div className="an-hero__actions">
            {featuredAlbum && (
              <button
                type="button"
                className="an-btn an-btn--solid"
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
            <Link className="an-btn an-btn--ghost" href="/tour">
              Live dates
            </Link>
          </div>
        </div>

        <h1 id="hero-heading" className="an-hero__wordmark">
          <span className="sr-only">AfroNile — African Root. Global grooves.</span>
          <span aria-hidden="true">AFRONILE</span>
        </h1>
      </section>

      {/* ── 01 Listen ───────────────────────────────────── */}
      <section id="discography" className="an-section an-listen">
        <div className="an-wrap">
          <header className="an-head">
            <span className="an-index">01</span>
            <div>
              <p className="an-kicker">Listen</p>
              <h2>
                A sound of <em>our own.</em>
              </h2>
            </div>
            <p className="an-head__aside">
              {trackCount} tracks · Ethiopian heritage, played through Afrobeat, funk and soul.
            </p>
          </header>

          <div className="an-listen__grid">
            {featuredAlbum && (
              <div className={cn('an-record', featuredIsPlaying && 'is-playing')}>
                <div className="an-record__disc" aria-hidden="true">
                  <Image
                    width={240}
                    height={240}
                    sizes="200px"
                    unoptimized={!featuredAlbum.coverImageUrl.startsWith('/')}
                    src={featuredAlbum.coverImageUrl}
                    alt=""
                  />
                </div>
                <div className="an-record__sleeve">
                  <Image
                    width={720}
                    height={720}
                    sizes="(max-width: 1023px) 90vw, 560px"
                    unoptimized={!featuredAlbum.coverImageUrl.startsWith('/')}
                    src={featuredAlbum.coverImageUrl}
                    alt={`${featuredAlbum.title} album cover`}
                  />
                </div>
                <div className="an-record__meta">
                  <div>
                    <p className="an-kicker">Featured release</p>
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
                            song.trackNumber.toString().padStart(2, '0')
                          )}
                        </span>
                        <span className="an-track__title">{song.title}</span>
                        <span className="an-track__time">
                          {formatDuration(song.durationSeconds)}
                        </span>
                        <span className="an-track__icon" aria-hidden="true">
                          {isSongPlaying ? (
                            <Pause className="h-3.5 w-3.5 fill-current" />
                          ) : (
                            <Play className="h-3.5 w-3.5 fill-current" />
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

      {/* ── 02 Watch ────────────────────────────────────── */}
      <section id="watch" className="an-section an-watch">
        <div className="an-wrap">
          <header className="an-head">
            <span className="an-index">02</span>
            <div>
              <p className="an-kicker">Watch</p>
              <h2>
                Sound you <em>can feel.</em>
              </h2>
            </div>
            <a
              className="an-link"
              href="https://www.youtube.com/watch?v=7GcKyu1B9BQ"
              target="_blank"
              rel="noopener noreferrer"
            >
              Watch on YouTube ↗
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
                <span className="an-play">
                  <Play className="h-6 w-6 fill-current ml-1" />
                </span>
              </button>
            )}
          </div>
          <div className="an-caption">
            <span>Now showing — Ayy Fikir ft. Dibekulu</span>
            <span>Official music video</span>
          </div>
        </div>
      </section>

      {/* ── 03 Live ─────────────────────────────────────── */}
      <section id="live" className="an-section an-live">
        <div className="an-wrap">
          <header className="an-head">
            <span className="an-index">03</span>
            <div>
              <p className="an-kicker">On stage</p>
              <h2>
                Meet us <em>there.</em>
              </h2>
            </div>
            <Link className="an-link" href="/tour">
              All live dates ↗
            </Link>
          </header>

          <div className="an-live__list">
            {events.length === 0 && (
              <div className="an-empty">
                <p className="an-empty__big">New dates soon.</p>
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

      {/* ── 04 The duo ──────────────────────────────────── */}
      <section className="an-section an-duo">
        <div className="an-wrap">
          <header className="an-head">
            <span className="an-index">04</span>
            <div>
              <p className="an-kicker">The duo</p>
              <h2>
                Two stories. <em>One frequency.</em>
              </h2>
            </div>
          </header>

          <div className="an-duo__grid">
            <figure className="an-portrait">
              <Image
                src="/selamino-biography.jpg"
                alt="Selamino, AfroNile guitarist"
                width={560}
                height={700}
              />
              <figcaption>
                <strong>Selamino</strong>
                <span>Guitar · Composition</span>
              </figcaption>
            </figure>
            <div className="an-duo__text">
              <p className="an-duo__quote">
                “Where the Nile meets the groove — heritage handed down, rhythm pushed forward.”
              </p>
              <p>
                {artist.bio?.split(/\n\s*\n/)[0] ||
                  'Selamino and Dave On The Track bring Ethiopian musical heritage and modern production into the same room. AfroNile is where their stories meet.'}
              </p>
              <Link className="an-btn an-btn--ghost" href="/artist">
                Read the story ↗
              </Link>
            </div>
            <figure className="an-portrait an-portrait--offset">
              <Image
                src="/dave-on-the-track-biography.jpg"
                alt="Dave On The Track, AfroNile producer"
                width={560}
                height={700}
              />
              <figcaption>
                <strong>Dave On The Track</strong>
                <span>Production · Keys</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ── 05 Merch ────────────────────────────────────── */}
      <section className="an-section an-merch">
        <div className="an-wrap">
          <header className="an-head">
            <span className="an-index">05</span>
            <div>
              <p className="an-kicker">Official merch</p>
              <h2>
                For the <em>collection.</em>
              </h2>
            </div>
            <Link className="an-link" href="/shop">
              Visit the shop ↗
            </Link>
          </header>

          <div className="an-merch__grid">
            {merchItems.length === 0 ? (
              <div className="an-empty">No merch listed yet.</div>
            ) : (
              merchItems.map((item) => (
                <article key={item.id} className="an-product">
                  <button
                    type="button"
                    className="an-product__stage"
                    aria-label={`View ${item.title}`}
                    onClick={() => setSelectedProduct(item)}
                  >
                    {renderProductGraphic(item.title, item.imageUrl)}
                    {item.stockQuantity <= 10 && item.stockQuantity > 0 && (
                      <span className="an-tag">Low stock</span>
                    )}
                    {item.stockQuantity === 0 && <span className="an-tag">Sold out</span>}
                  </button>
                  <div className="an-product__info">
                    <div>
                      <h3>{item.title}</h3>
                      <span className="an-product__price">{formatPrice(item.priceCents)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(event) => handleAddMerchToCart(item, event)}
                      disabled={item.stockQuantity === 0}
                      className="an-btn an-btn--solid an-btn--sm"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add to bag
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* ── Booking ─────────────────────────────────────── */}
      <section className="an-booking">
        <div className="an-wrap">
          <p className="an-kicker">Festivals · Venues · Private events</p>
          <a
            className="an-booking__cta"
            href={`mailto:${site.email}?subject=AfroNile%20booking%20inquiry`}
          >
            <span>Book</span>
            <span>
              AfroNile <i>↗</i>
            </span>
          </a>
          <div className="an-booking__foot">
            <span>{site.email}</span>
            <span>Bring the groove to your stage.</span>
          </div>
        </div>
      </section>

      {selectedProduct && (
        <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  );
}

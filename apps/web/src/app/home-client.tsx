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

  return (
    <div className="afronile-home w-full bg-[#0f0a08] relative overflow-hidden">
      <section className="artist-hero" aria-labelledby="hero-heading">
        <h1 id="hero-heading" className="sr-only">
          AfroNile — Ethiopian roots. Global grooves.
        </h1>
        <Image
          src="/Hero.jpg"
          alt="AfroNile — The New Wave artwork"
          fill
          priority
          sizes="100vw"
          className="hero-art"
        />
        <div className="hero-shade" />
      </section>
      <div className="artist-masthead">
        <div className="masthead-details">
          <span>Ethiopian roots / Global grooves</span>
          <span>Selamino + Dave On The Track</span>
        </div>
        <p className="masthead-name" aria-hidden="true">
          AFRONILE<span>✳</span>
        </p>
        <div className="masthead-details">
          <span>Afrobeat · Funk · Soul · Jazz</span>
          <a href="#discography">Enter the sound ↙</a>
        </div>
      </div>

      {/* Constrained Grid Content Container */}
      <div className="home-sections z-10 relative">
        {/* Music & Album section */}
        <section id="discography" className="record-section">
          <div className="record-intro">
            <p className="chapter-label">Side A / The music</p>
            <h2>
              A sound of
              <br />
              <em>our own.</em>
            </h2>
            <p>
              Ethiopian heritage. A new rhythm.
              <br />
              Listen all the way through.
            </p>
          </div>
          {/* Album Artwork Side Card */}
          <div className="record-sleeve group text-left">
            {albums.slice(0, 1).map((album) => (
              <div key={album.id} className="space-y-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="sleeve-art relative aspect-square group">
                    <Image
                      width={640}
                      height={640}
                      unoptimized={!album.coverImageUrl.startsWith('/')}
                      src={album.coverImageUrl}
                      alt={album.title}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="sleeve-play absolute inset-0 flex items-end justify-end p-5">
                      <button
                        onClick={() => handleAlbumPlayToggle(album)}
                        className="h-16 w-16 rounded-full bg-[#f0e3ca] text-[#291c15] flex items-center justify-center hover:scale-105 active:scale-95 transition shadow-lg cursor-pointer"
                        aria-label={isAlbumPlaying(album) ? 'Pause album' : 'Play album'}
                      >
                        {isAlbumPlaying(album) ? (
                          <Pause className="h-5 w-5 fill-current" />
                        ) : (
                          <Play className="h-5 w-5 fill-current ml-0.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-primary uppercase tracking-widest block font-mono">
                      Featured release
                    </span>
                    <h3 className="text-xl font-serif font-bold text-white tracking-wide">
                      {album.title}
                    </h3>
                  </div>
                </div>

                <div className="border-t border-zinc-800 pt-4 flex items-center justify-end">
                  <button
                    onClick={() => handleAlbumPlayToggle(album)}
                    className={cn(
                      'h-9 px-5 rounded bg-primary hover:bg-primary/90 text-[10px] font-bold uppercase tracking-wider text-white flex items-center gap-1.5 transition active:scale-98 cursor-pointer',
                      !isAlbumPlaying(album) && 'hover:brightness-110',
                    )}
                    aria-label={isAlbumPlaying(album) ? 'Pause' : 'Listen Now'}
                  >
                    {isAlbumPlaying(album) ? (
                      <>
                        <Pause className="h-3.5 w-3.5 fill-current" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Listen Now</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Tracklist List View */}
          <div className="record-tracklist text-left">
            <div className="tracklist-caption">
              <span>Track listing</span>
              <span>
                {albums.reduce((total, album) => total + album.songs.length, 0)} tracks / Press play
              </span>
            </div>

            <div className="space-y-2">
              {albums.flatMap((album) =>
                album.songs.map((song) => {
                  const isActive = currentTrack?.id === song.id;
                  const isSongPlaying = isActive && isPlaying;
                  return (
                    <div
                      key={song.id}
                      className={cn(
                        'record-track flex items-center justify-between transition-all duration-200 group',
                        isActive
                          ? 'border-primary/20 bg-[#d95f30]/5'
                          : 'border-zinc-900 bg-zinc-900/10',
                      )}
                    >
                      <div className="flex flex-1 items-center gap-3 min-w-0 pr-3">
                        <span className="text-xs font-bold text-zinc-650 w-4 text-center tabular-nums font-mono">
                          {song.trackNumber.toString().padStart(2, '0')}
                        </span>
                        <button
                          onClick={() => handleSongPlayToggle(album, song)}
                          className={cn(
                            'h-11 w-11 rounded-full border flex items-center justify-center shrink-0 transition shadow-sm cursor-pointer',
                            isActive
                              ? 'bg-primary border-primary text-white scale-100'
                              : 'border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white bg-zinc-950/40 hover:scale-105 active:scale-95',
                          )}
                          aria-label={isSongPlaying ? `Pause ${song.title}` : `Play ${song.title}`}
                        >
                          {isSongPlaying ? (
                            <Pause className="h-3.5 w-3.5 fill-current" />
                          ) : (
                            <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                          )}
                        </button>
                        <span
                          className={cn(
                            'text-sm font-semibold truncate',
                            isActive ? 'text-primary' : 'text-zinc-200',
                          )}
                        >
                          {song.title}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-4 text-xs font-medium font-mono tabular-nums text-zinc-550">
                        <span>
                          {Math.floor(song.durationSeconds / 60)}:
                          {(song.durationSeconds % 60).toString().padStart(2, '0')}
                        </span>
                      </div>
                    </div>
                  );
                }),
              )}
            </div>
          </div>
        </section>

        <section id="watch" className="cinema-section scroll-mt-28">
          <div className="section-heading">
            <div>
              <p className="chapter-label">Side B / In motion</p>
              <h2>
                Sound you
                <br />
                <em>can feel.</em>
              </h2>
            </div>
            <a
              href="https://www.youtube.com/watch?v=7GcKyu1B9BQ"
              target="_blank"
              rel="noopener noreferrer"
            >
              Watch on YouTube ↗
            </a>
          </div>
          <iframe
            src="https://www.youtube-nocookie.com/embed/7GcKyu1B9BQ?rel=0"
            title="AfroNile music performance"
            loading="lazy"
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="cinema-screen aspect-video w-full bg-black"
          />
          <div className="film-caption">
            <span>AfroNile / Ayy Fikir</span>
            <span>Picture. Rhythm. Feeling.</span>
          </div>
        </section>

        {/* Tour & Shows Section */}
        <section className="shows-section space-y-8 text-left">
          <div className="section-heading">
            <div>
              <p className="chapter-label">The live experience</p>
              <h2>
                Meet us <em>there.</em>
              </h2>
            </div>
            <Link href="/tour">All live dates ↗</Link>
          </div>

          <div className="space-y-3">
            {events.length === 0 && (
              <p className="rounded-lg border border-white/10 p-6 text-muted-foreground">
                New dates are on the way. Follow AfroNile for the next announcement.
              </p>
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
        </section>

        <section className="about-preview artist-story">
          <div className="portrait-pair grid grid-cols-2 gap-3">
            <Image
              src="/selamino-biography.jpg"
              alt="Selamino, AfroNile guitarist"
              width={420}
              height={560}
              className="aspect-[3/4] object-cover"
            />
            <Image
              src="/dave-on-the-track-biography.jpg"
              alt="Dave On The Track, AfroNile producer"
              width={420}
              height={560}
              className="mt-10 aspect-[3/4] object-cover"
            />
          </div>
          <div>
            <p className="chapter-label">The people behind the sound</p>
            <h2>
              Two stories.
              <br />
              <em>One frequency.</em>
            </h2>
            <p className="my-6 text-muted-foreground leading-relaxed">
              {artist.bio?.split(/\n\s*\n/)[0] ||
                'Selamino and Dave On The Track bring Ethiopian musical heritage and modern production into the same room. AfroNile is where their stories meet.'}
            </p>
            <Link className="text-link" href="/artist">
              Meet AfroNile <span>↗</span>
            </Link>
          </div>
        </section>

        {/* Merchandise Shop */}
        <section className="merch-section space-y-8 text-left">
          <div className="section-heading">
            <div>
              <p className="chapter-label">Objects from our world</p>
              <h2>
                For the <em>collection.</em>
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 transition hover:text-primary"
            >
              View all
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {merchItems.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-dashed border-white/10 py-16 text-center font-mono text-sm text-zinc-400">
                No merch listed yet.
              </div>
            ) : (
              merchItems.map((item) => (
                <div key={item.id} className="merch-object group flex flex-col justify-between">
                  <div className="space-y-5 text-left">
                    {/* Bright product stage — same treatment as /shop */}
                    <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-black/5 bg-[#f7f1e8] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]">
                      <div className="absolute inset-0 bg-gradient-to-b from-white/70 via-transparent to-[#e8dcc8]/40 pointer-events-none" />
                      <div className="relative h-full w-full">
                        <button
                          type="button"
                          className="h-full w-full"
                          aria-label={`View ${item.title}`}
                          onClick={() => setSelectedProduct(item)}
                        >
                          {renderProductGraphic(item.title, item.imageUrl)}
                        </button>
                      </div>

                      {item.stockQuantity <= 10 && item.stockQuantity > 0 && (
                        <span className="absolute top-3 right-3 rounded-md border border-amber-600/20 bg-amber-400 px-2 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-black shadow-sm">
                          Low Stock
                        </span>
                      )}
                      {item.stockQuantity === 0 && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0f0a08]/65">
                          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-white">
                            Out of Stock
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1 px-1">
                      <span className="block font-mono text-[9px] font-bold uppercase tracking-widest text-primary">
                        AfroNile merchandise
                      </span>
                      <h3 className="text-base font-bold text-white transition-colors group-hover:text-primary">
                        {item.title}
                      </h3>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/15 px-1 pt-4">
                    <span className="font-mono text-lg font-bold tabular-nums text-white">
                      {formatPrice(item.priceCents)}
                    </span>
                    <button
                      type="button"
                      onClick={(event) => handleAddMerchToCart(item, event)}
                      disabled={item.stockQuantity === 0}
                      className="flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-5 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg shadow-primary/25 transition hover:bg-primary/95 active:scale-98 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 disabled:shadow-none"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Purchase</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <section className="community-section site-container">
        <p className="eyebrow">Stay in the rhythm</p>
        <h2>There’s more to come.</h2>
        <p>New music, live moments and stories from the studio.</p>
        <Link className="button-outline" href="/artist">
          Follow AfroNile ↗
        </Link>
        <p className="text-xs">Mailing-list signup coming soon.</p>
      </section>
      <section className="booking-section">
        <div className="site-container">
          <p className="eyebrow">Festivals · Venues · Private events</p>
          <h2>
            Bring the groove
            <br />
            <em>to your stage.</em>
          </h2>
          <a
            className="button-primary"
            href={`mailto:${site.email}?subject=AfroNile%20booking%20inquiry`}
          >
            Let’s make it happen ↗
          </a>
        </div>
      </section>
      {selectedProduct && (
        <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  );
}

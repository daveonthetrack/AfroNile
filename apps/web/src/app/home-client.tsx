'use client';

import React, { useState } from 'react';
import { Play, Pause, ShoppingCart, Plus, Disc, Music } from 'lucide-react';
import { EventRow, TicketStatus } from '../modules/commerce/components/event-row';
import { cn } from '../lib/utils';
import { useAudioStore, Track } from '../modules/audio/hooks/useAudioStore';
import { useCartStore } from '../modules/commerce/hooks/useCartStore';
import { SignatureVinyl } from '../components/shared/signature-vinyl';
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
    socialLinks: any;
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
  const featuredAlbum = albums[0];
  const featuredFirstSong = featuredAlbum?.songs[0];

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

  const handleSongPlayToggle = (album: (typeof albums)[number], song: (typeof album.songs)[number]) => {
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

  const handleAddMerchToCart = (item: typeof merchItems[number], event?: React.MouseEvent) => {
    event?.stopPropagation();
    addItem({
      id: item.id,
      title: item.title,
      priceCents: item.priceCents,
      sku: item.sku,
      type: 'MERCHANDISE',
    });
  };

  const handleAddTicketToCart = (event: typeof events[number], product: typeof ticketProducts[number]) => {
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
        <img
          src={src}
          alt={title}
          className="h-full w-full object-contain p-4 transition-transform duration-700 group-hover:scale-105"
        />
      );
    }

    return (
      <div className="flex flex-col items-center justify-center gap-2 p-8 text-zinc-500">
        <Disc className="h-12 w-12 stroke-[1] text-zinc-400" />
        <span className="font-mono text-[9px] tracking-widest text-zinc-500">AFRONILE EDITIONS</span>
      </div>
    );
  };

  return (
    <div className="w-full bg-[#0f0a08] relative overflow-hidden">
      
      {/* Background warm canvas gradient mesh */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-[#d95f30]/10 blur-[160px] opacity-60" />
        <div className="absolute bottom-1/3 right-1/4 w-[500px] h-[500px] rounded-full bg-[#f3b775]/10 blur-[140px] opacity-45" />
      </div>

      {/* Full-Screen Edge-to-Edge Hero Header Section (Inspired directly by the visualizer artwork) */}
      <section className="relative overflow-hidden w-full min-h-screen flex flex-col justify-center px-6 md:px-12 lg:px-20 pb-20 pt-28 group select-none z-10">
        
        {/* Background Hero Image */}
        <img 
          src="/Hero.jpg" 
          alt="AfroNile Hero"
          className="absolute inset-0 w-full h-full object-cover z-0 opacity-90 pointer-events-none transition-all duration-[3000ms] group-hover:scale-105"
        />
        
        {/* Dark Vignette Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f0a08] via-[#0f0a08]/40 to-[#0f0a08]/50 z-0" />

        <div className="relative z-10 flex flex-col items-center justify-center text-center max-w-5xl mx-auto space-y-10 w-full">
          
          {/* Top Line: THE NEW WAVE */}
          <div className="space-y-4">
            <span className="text-xs uppercase tracking-[0.4em] text-[#f3b775] font-semibold block animate-pulse">
              The New Wave
            </span>
            
            {/* Middle Line: AFRONILE (Editorial distressed typography representation) */}
            <h1 className="text-6xl sm:text-8xl md:text-9xl font-serif font-black tracking-[0.08em] leading-none text-gold-shimmer select-text uppercase drop-shadow-[0_4px_12px_rgba(217,95,48,0.15)]">
              {artist.stageName}
            </h1>

            {/* Bottom Line: DAVE ON THE TRACK x SELAMINO */}
            <span className="text-[10px] md:text-xs uppercase tracking-[0.3em] text-[#e28a47] font-medium block">
              Dave On The Track x Selamino
            </span>
          </div>

          {/* Description biography & controls */}
          <div className="max-w-2xl space-y-8 flex flex-col items-center">
            <p className="text-sm md:text-base text-zinc-400 font-light leading-relaxed max-w-xl">
              Music is the most beautiful thing we can give. We give it with two voices, one heartbeat.
              <span className="mt-2 block font-medium text-[#e28a47]">AfroNile</span>
            </p>
            
            <div className="flex flex-wrap gap-4 justify-center">
              <button 
                onClick={() => {
                  if (!featuredAlbum || !featuredFirstSong) return;
                  if (currentTrack?.id === featuredFirstSong.id) {
                    togglePlay();
                    return;
                  }
                  handleAlbumPlayToggle(featuredAlbum);
                }}
                className="h-10 px-8 rounded-md bg-primary hover:bg-primary/95 text-[10px] font-bold uppercase tracking-wider text-white flex items-center gap-2 shadow-lg transition active:scale-98 cursor-pointer"
                aria-label={featuredAlbum && isAlbumPlaying(featuredAlbum) ? 'Pause' : 'Listen Now'}
              >
                {featuredAlbum && isAlbumPlaying(featuredAlbum) ? (
                  <>
                    <Pause className="h-3.5 w-3.5 fill-current" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                    <span>Listen Now</span>
                  </>
                )}
              </button>
              <Link 
                href="/artist"
                className="h-10 px-8 rounded-md border border-zinc-800 bg-zinc-900/30 hover:bg-zinc-900/60 text-[10px] font-bold uppercase tracking-wider text-zinc-200 flex items-center justify-center transition backdrop-blur-sm"
              >
                Read Biography
              </Link>
            </div>
          </div>

          {/* Turntable / Vinyl Assembly */}
          <div className="w-full max-w-md pt-4">
            <SignatureVinyl />
          </div>

        </div>

        {/* Scroll Indicator details */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 opacity-35 hover:opacity-75 transition-opacity duration-300 pointer-events-none">
          <span className="text-[8px] uppercase tracking-[0.25em] text-[#e28a47] font-bold font-sans">Scroll to explore</span>
          <div className="h-5 w-3.5 border border-zinc-800 rounded-full flex items-start justify-center p-0.5">
            <div className="w-1 h-1.5 bg-[#d95f30] rounded-full animate-bounce mt-0.5" />
          </div>
        </div>
      </section>

      {/* Constrained Grid Content Container */}
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-24 space-y-36 z-10 relative">
        
        {/* Music & Album section */}
        <section id="discography" className="grid grid-cols-1 lg:grid-cols-3 gap-16 items-start scroll-reveal">
          
          {/* Album Artwork Side Card */}
          <div className="lg:col-span-1 glass-card p-6 rounded-lg relative overflow-hidden group text-left">
            {albums.map((album) => (
              <div key={album.id} className="space-y-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="relative aspect-square overflow-hidden rounded-md border border-zinc-800 group shadow-2xl">
                    <img
                      src={album.coverImageUrl}
                      alt={album.title}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300">
                      <button 
                        onClick={() => handleAlbumPlayToggle(album)}
                        className="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center hover:scale-105 active:scale-95 transition shadow-lg cursor-pointer"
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
                    <span className="text-[9px] font-bold text-primary uppercase tracking-widest block font-mono">Nile Basin Record Release</span>
                    <h3 className="text-xl font-serif font-bold text-white tracking-wide">{album.title}</h3>
                  </div>
                </div>

                <div className="border-t border-zinc-800 pt-4 flex items-center justify-end">
                  <button
                    onClick={() => handleAlbumPlayToggle(album)}
                    className={cn(
                      'h-9 px-5 rounded bg-primary hover:bg-primary/90 text-[10px] font-bold uppercase tracking-wider text-white flex items-center gap-1.5 transition active:scale-98 cursor-pointer',
                      !isAlbumPlaying(album) && 'animate-pulse'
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
          <div className="lg:col-span-2 space-y-6 text-left">
            <div className="flex items-center gap-2.5 px-1 border-b border-zinc-900 pb-2">
              <Disc className="h-5 w-5 text-primary" />
              <h2 className="text-base font-serif font-bold text-white tracking-wider uppercase">Album Tracklist</h2>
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
                        'flex items-center justify-between p-4 rounded border transition-all duration-200 group',
                        isActive
                          ? 'border-primary/20 bg-[#d95f30]/5'
                          : 'border-zinc-900 bg-zinc-900/10'
                      )}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span className="text-xs font-bold text-zinc-650 w-4 text-center tabular-nums font-mono">
                          {song.trackNumber.toString().padStart(2, '0')}
                        </span>
                        <button
                          onClick={() => handleSongPlayToggle(album, song)}
                          className={cn(
                            'h-8 w-8 rounded-full border flex items-center justify-center shrink-0 transition shadow-sm cursor-pointer',
                            isActive
                              ? 'bg-primary border-primary text-white scale-100'
                              : 'border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white bg-zinc-950/40 hover:scale-105 active:scale-95'
                          )}
                          aria-label={isSongPlaying ? `Pause ${song.title}` : `Play ${song.title}`}
                        >
                          {isSongPlaying ? (
                            <Pause className="h-3.5 w-3.5 fill-current" />
                          ) : (
                            <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                          )}
                        </button>
                        <span className={cn('text-xs font-semibold tracking-wide truncate', isActive ? 'text-primary' : 'text-zinc-200')}>
                          {song.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-xs font-medium font-mono tabular-nums text-zinc-550">
                        <span>{Math.floor(song.durationSeconds / 60)}:{(song.durationSeconds % 60).toString().padStart(2, '0')}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* Music Video — ambient embed (no YouTube chrome / interaction) */}
        <section className="space-y-6 scroll-reveal text-left">
          <div className="flex items-center gap-2 border-b border-zinc-900 pb-3">
            <Play className="h-4.5 w-4.5 text-primary" />
            <h2 className="text-base font-serif font-bold text-white tracking-wider uppercase">Music Video</h2>
          </div>
          <div className="relative overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950 shadow-2xl">
            <div className="relative aspect-video w-full overflow-hidden">
              {/* Scale past edges so YouTube logo / title chrome stay cropped out */}
              <iframe
                src="https://www.youtube-nocookie.com/embed/7GcKyu1B9BQ?autoplay=1&mute=1&controls=0&disablekb=1&fs=0&iv_load_policy=3&modestbranding=1&playsinline=1&rel=0&showinfo=0&loop=1&playlist=7GcKyu1B9BQ"
                title="AfroNile music video"
                allow="autoplay; encrypted-media"
                referrerPolicy="strict-origin-when-cross-origin"
                tabIndex={-1}
                className="pointer-events-none absolute left-1/2 top-1/2 h-[115%] w-[115%] max-w-none -translate-x-1/2 -translate-y-1/2 border-0"
              />
              {/* Blocks clicks/hover so YouTube UI never appears */}
              <div
                className="absolute inset-0 z-10 cursor-default"
                aria-hidden="true"
              />
              {/* Soft edge blend into page */}
              <div
                className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#0f0a08]/50 via-transparent to-[#0f0a08]/20"
                aria-hidden="true"
              />
            </div>
          </div>
        </section>

        {/* Tour & Shows Section */}
        <section className="space-y-8 scroll-reveal text-left">
          <div className="flex items-center gap-2 border-b border-zinc-900 pb-3">
            <Music className="h-4.5 w-4.5 text-primary" />
            <h2 className="text-base font-serif font-bold text-white tracking-wider uppercase">Tour & Live Dates</h2>
          </div>

          <div className="space-y-3">
            {events.map((event) => {
              const ticketProd = ticketProducts.find((p) => p.sku === `TICKET_${event.id}`);
              const status: TicketStatus = 
                !ticketProd || ticketProd.stockQuantity === 0 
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
                  priceCents={ticketProd?.priceCents || 4500}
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

        {/* Merchandise Shop */}
        <section className="space-y-8 text-left">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4.5 w-4.5 text-primary" />
              <h2 className="text-base font-serif font-bold uppercase tracking-wider text-white">Official Shop</h2>
            </div>
            <Link
              href="/shop"
              className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 transition hover:text-primary"
            >
              View all
            </Link>
          </div>
          
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {merchItems.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-dashed border-white/10 py-16 text-center font-mono text-sm text-zinc-400">
                No merch listed yet.
              </div>
            ) : (
              merchItems.map((item) => (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedProduct(item)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setSelectedProduct(item);
                    }
                  }}
                  className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/20 bg-[#1f1915] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.35)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:bg-[#2a221c] hover:shadow-[0_24px_60px_rgba(217,95,48,0.14)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  <div className="space-y-5 text-left">
                    {/* Bright product stage — same treatment as /shop */}
                    <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-black/5 bg-[#f7f1e8] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]">
                      <div className="absolute inset-0 bg-gradient-to-b from-white/70 via-transparent to-[#e8dcc8]/40 pointer-events-none" />
                      <div className="relative h-full w-full">
                        {renderProductGraphic(item.title, item.imageUrl)}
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
                        Collector Edition
                      </span>
                      <h3 className="truncate text-base font-bold text-white transition-colors group-hover:text-primary">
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

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}

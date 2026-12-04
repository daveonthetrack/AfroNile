'use client';

import Image from 'next/image';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useAudioStore } from '../../modules/audio/hooks/useAudioStore';
import { Play, Pause } from 'lucide-react';
import { cn } from '../../lib/utils';

/** Scroll past ~85% of viewport (hero is min-h-screen) before docking the vinyl. */
function getHeroScrollThreshold() {
  return window.innerHeight * 0.85;
}

export function SignatureVinyl() {
  const { currentTrack, isPlaying, togglePlay } = useAudioStore();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);
  const [mounted, setMounted] = useState(false);
  const vinylRef = useRef<HTMLDivElement>(null);
  const isMinimizedRef = useRef(false);
  const previousBoundsRef = useRef<DOMRect | null>(null);

  useEffect(() => {
    setMounted(true);
    let animationFrame: number | null = null;

    const handleScroll = () => {
      if (animationFrame !== null) return;

      animationFrame = window.requestAnimationFrame(() => {
        const scrolled = window.scrollY;
        const heroThreshold = getHeroScrollThreshold();
        const shouldMinimize = scrolled > heroThreshold;
        const shouldExpand = scrolled < heroThreshold * 0.4;

        if (shouldMinimize && !isMinimizedRef.current) {
          previousBoundsRef.current = vinylRef.current?.getBoundingClientRect() ?? null;
          isMinimizedRef.current = true;
          setIsMinimized(true);
        } else if (shouldExpand && isMinimizedRef.current) {
          previousBoundsRef.current = vinylRef.current?.getBoundingClientRect() ?? null;
          isMinimizedRef.current = false;
          setIsMinimized(false);
        }

        setScrollProgress(scrolled * 0.15);
        animationFrame = null;
      });
    };

    const handleResize = () => handleScroll();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  useLayoutEffect(() => {
    const previousBounds = previousBoundsRef.current;
    const vinyl = vinylRef.current;

    if (!previousBounds || !vinyl) return;

    previousBoundsRef.current = null;
    const nextBounds = vinyl.getBoundingClientRect();
    const translateX = previousBounds.left - nextBounds.left;
    const translateY = previousBounds.top - nextBounds.top;
    const scaleX = previousBounds.width / nextBounds.width;
    const scaleY = previousBounds.height / nextBounds.height;

    vinyl.style.transformOrigin = 'top left';
    vinyl.style.transition = 'none';
    vinyl.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scaleX}, ${scaleY})`;
    void vinyl.offsetWidth;
    vinyl.style.transition = 'transform 700ms cubic-bezier(0.16, 1, 0.3, 1)';
    vinyl.style.transform = '';
  }, [isMinimized]);

  if (!mounted) return null;

  const spinRotation = (scrollProgress % 360).toFixed(2);
  const labelImage = currentTrack?.coverImageUrl || '/nile_waves_album_art.jpg';

  return (
    <div
      ref={vinylRef}
      className={cn(
        'select-none pointer-events-auto',
        isMinimized
          ? 'fixed bottom-28 right-4 z-[55] h-16 w-16 animate-in fade-in slide-in-from-bottom-3 duration-500 md:bottom-32 md:right-6 md:h-20 md:w-20'
          : 'relative z-40 mx-auto h-[280px] w-[280px] sm:h-[360px] sm:w-[360px] md:h-[450px] md:w-[450px]',
      )}
    >
      {/* Turntable deck — hero only */}
      <div
        className={cn(
          'absolute inset-0 flex items-center justify-center rounded-[2.5rem] border border-white/5 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black shadow-2xl transition-all duration-700 ease-out',
          isMinimized ? 'pointer-events-none scale-75 opacity-0' : 'scale-100 opacity-100',
        )}
      >
        <div className="absolute left-4 top-4 h-2 w-2 rounded-full border border-white/10 bg-zinc-800" />
        <div className="absolute right-4 top-4 h-2 w-2 rounded-full border border-white/10 bg-zinc-800" />
        <div className="absolute bottom-4 left-4 h-2 w-2 rounded-full border border-white/10 bg-zinc-800" />
        <div className="absolute bottom-4 right-4 h-2 w-2 rounded-full border border-white/10 bg-zinc-800" />

        <div className="absolute right-8 top-1/4 bottom-1/4 flex w-1 items-center justify-center rounded-full border-l border-white/5 bg-zinc-900">
          <div className="h-6 w-4 cursor-pointer rounded-sm border border-white/10 bg-zinc-800 shadow-md transition hover:bg-zinc-700" />
        </div>

        <button
          onClick={togglePlay}
          className="absolute bottom-6 left-6 flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-zinc-800 shadow-md transition hover:bg-zinc-700 active:scale-95"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5 fill-current text-emerald-400" />
          ) : (
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current text-zinc-200" />
          )}
        </button>

        <div className="absolute left-12 top-6 flex gap-1.5 font-mono text-[8px] text-zinc-600">
          <span className={cn(isPlaying && 'text-primary')}>33 RPM</span>
          <span>/</span>
          <span>45 RPM</span>
        </div>
      </div>

      {/* Vinyl disc */}
      <div
        onClick={isMinimized ? togglePlay : undefined}
        style={!isPlaying ? { transform: `rotate(${parseFloat(spinRotation)}deg)` } : undefined}
        className={cn(
          'absolute flex cursor-pointer items-center justify-center overflow-hidden rounded-full bg-black shadow-2xl',
          isPlaying && 'animate-spin-continuous',
          !isPlaying && 'transition-transform duration-300 ease-out',
          isMinimized
            ? 'inset-0 border border-white/15 ring-2 ring-primary/25 shadow-[0_8px_32px_rgba(0,0,0,0.6)]'
            : 'inset-8 border-4 border-zinc-900 sm:inset-10 md:inset-12',
        )}
      >
        <div className="absolute inset-0 rounded-full opacity-35 bg-[radial-gradient(circle_at_center,transparent_40%,#111_40%,#111_42%,transparent_42%,transparent_50%,#111_50%,#111_52%,transparent_52%,transparent_60%,#111_60%,#111_62%,transparent_62%,transparent_70%,#111_70%,#111_72%,transparent_72%,transparent_80%,#111_80%,#111_82%,transparent_82%,transparent_90%,#111_90%,#111_92%,transparent_92%)]" />
        <div className="pointer-events-none absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_15deg,rgba(255,255,255,0.1)_30deg,transparent_45deg,transparent_195deg,rgba(255,255,255,0.1)_210deg,transparent_225deg)] opacity-25" />

        <div
          className={cn(
            'relative flex items-center justify-center overflow-hidden rounded-full border border-black bg-zinc-900 shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)] transition-all duration-700',
            isMinimized ? 'h-6 w-6' : 'h-24 w-24 sm:h-32 sm:w-32 md:h-36 md:w-36',
          )}
        >
          <Image
            width={640}
            height={640}
            unoptimized={!labelImage.startsWith('/')}
            src={labelImage}
            alt="Vinyl label"
            className="h-full w-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-black/10" />
          <div className="absolute h-2 w-2 rounded-full border border-white/20 bg-zinc-950 shadow-inner" />
        </div>

        {isMinimized && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity hover:opacity-100">
            {isPlaying ? (
              <Pause className="h-4 w-4 text-white" aria-hidden />
            ) : (
              <Play className="ml-0.5 h-4 w-4 text-white" aria-hidden />
            )}
          </div>
        )}
      </div>

      {/* Tonearm — hero only */}
      <div
        className={cn(
          'absolute origin-top-right transition-all duration-700 ease-out',
          isMinimized ? 'pointer-events-none opacity-0' : 'opacity-100',
          'right-8 top-8 h-48 w-24 sm:h-64 sm:w-32',
        )}
      >
        <svg
          viewBox="0 0 100 200"
          fill="none"
          stroke="currentColor"
          className="h-full w-full stroke-2 text-zinc-400"
          style={{
            transform: isPlaying ? 'rotate(18deg)' : 'rotate(0deg)',
            transformOrigin: '80px 20px',
            transition: 'transform 1.2s cubic-bezier(0.25, 1, 0.5, 1)',
          }}
        >
          <circle cx="80" cy="20" r="12" fill="#18181b" stroke="#3f3f46" strokeWidth="2" />
          <circle cx="80" cy="20" r="4" fill="#d4af37" />
          <rect x="72" y="2" width="16" height="8" rx="1" fill="#27272a" />
          <path
            d="M 80,20 C 80,80 50,110 50,160 L 50,175"
            stroke="#b3a594"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <g transform="translate(42, 172)">
            <polygon points="8,0 8,18 0,14 0,4" fill="#27272a" stroke="#52525b" />
            <rect x="2" y="6" width="4" height="2" fill="#d4af37" />
          </g>
        </svg>
      </div>
    </div>
  );
}

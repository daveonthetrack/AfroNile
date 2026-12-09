'use client';
import { EditorialHeader } from '@/components/shared/editorial-header';

import Image from 'next/image';

import React, { useState } from 'react';
import Link from 'next/link';
import { Play, Pause, ArrowUpRight } from 'lucide-react';
import { trackSlug } from '@/lib/tracks';
import { useAudioStore, Track } from '../../modules/audio/hooks/useAudioStore';
import { cn } from '../../lib/utils';

export interface MusicClientProps {
  artistName: string;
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
}

export function MusicClient({ artistName, albums }: MusicClientProps) {
  const { playTrack, currentTrack, isPlaying, togglePlay } = useAudioStore();
  const [activeAlbumId, setActiveAlbumId] = useState<string>(albums[0]?.id || '');

  const activeAlbum = albums.find((a) => a.id === activeAlbumId) || albums[0];
  const isActiveAlbumPlaying = Boolean(
    isPlaying && activeAlbum?.songs.some((song) => song.id === currentTrack?.id),
  );

  const toPlaylist = (album: MusicClientProps['albums'][number]): Track[] =>
    album.songs.map((song) => ({
      id: song.id,
      title: song.title,
      artistName,
      coverImageUrl: album.coverImageUrl,
      audioUrl: song.audioUrl,
      durationSeconds: song.durationSeconds,
    }));

  const playAlbum = () => {
    if (!activeAlbum || activeAlbum.songs.length === 0) return;
    if (activeAlbum.songs.some((song) => song.id === currentTrack?.id)) {
      togglePlay();
      return;
    }
    playTrack(toPlaylist(activeAlbum)[0]);
  };

  const totalSeconds = activeAlbum?.songs.reduce((t, s) => t + s.durationSeconds, 0) ?? 0;

  return (
    <div className="music-page">
      <EditorialHeader
        eyebrow="The AfroNile discography"
        title="Our"
        accent="Music"
      />

      {albums.length > 1 && (
        <div className="album-tabs" role="tablist" aria-label="Albums">
          {albums.map((album) => {
            const isActive = album.id === activeAlbum?.id;
            return (
              <button
                key={album.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveAlbumId(album.id)}
                className={cn('album-tab', isActive && 'is-active')}
              >
                <Image
                  width={96}
                  height={96}
                  unoptimized={!album.coverImageUrl.startsWith('/')}
                  src={album.coverImageUrl}
                  alt=""
                />
                <span>{album.title}</span>
              </button>
            );
          })}
        </div>
      )}

      {activeAlbum ? (
        <div className="an-listen">
          <div className="an-album">
            <div className="an-album__cover">
              <Image
                width={720}
                height={720}
                sizes="(max-width: 1023px) 90vw, 480px"
                unoptimized={!activeAlbum.coverImageUrl.startsWith('/')}
                src={activeAlbum.coverImageUrl}
                alt={`${activeAlbum.title} album cover`}
              />
            </div>
            <div className="an-album__meta">
              <div>
                <p className="an-eyebrow">
                  {artistName} · {activeAlbum.songs.length} tracks · {Math.round(totalSeconds / 60)}{' '}
                  min
                </p>
                <h2>{activeAlbum.title}</h2>
              </div>
              <button
                type="button"
                disabled={activeAlbum.songs.length === 0}
                onClick={playAlbum}
                aria-label={isActiveAlbumPlaying ? 'Pause album' : 'Play album'}
                className="an-play"
              >
                {isActiveAlbumPlaying ? (
                  <Pause className="h-5 w-5 fill-current" />
                ) : (
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                )}
              </button>
            </div>
            <p className="an-album__note">Free to stream</p>
          </div>

          <ol className="an-tracks">
            {activeAlbum.songs.map((song) => {
              const isActive = currentTrack?.id === song.id;
              const isSongPlaying = isActive && isPlaying;
              return (
                <li key={song.id} className={cn('an-track an-track--linked', isActive && 'is-active')}>
                  <button
                    type="button"
                    onClick={() => {
                      if (isActive) {
                        togglePlay();
                        return;
                      }
                      playTrack({
                        id: song.id,
                        title: song.title,
                        artistName,
                        coverImageUrl: activeAlbum.coverImageUrl,
                        audioUrl: song.audioUrl,
                        durationSeconds: song.durationSeconds,
                      });
                    }}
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
                        <>
                          <span className="an-track__n">{song.trackNumber}</span>
                          <Play className="an-track__hover h-3.5 w-3.5 fill-current" />
                        </>
                      )}
                    </span>
                    <span className="an-track__title">{song.title}</span>
                    <span className="an-track__time">
                      {Math.floor(song.durationSeconds / 60)}:
                      {(song.durationSeconds % 60).toString().padStart(2, '0')}
                    </span>
                  </button>
                  <Link
                    href={`/music/${trackSlug(song.title)}`}
                    className="an-track__go"
                    aria-label={`About ${song.title}`}
                    title={`About ${song.title}`}
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      ) : (
        <div className="an-empty">No albums published yet.</div>
      )}
    </div>
  );
}

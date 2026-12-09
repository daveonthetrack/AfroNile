'use client';

import { Play, Pause } from 'lucide-react';
import { useAudioStore, type Track } from '@/modules/audio/hooks/useAudioStore';

/** Plays this song, then carries on through the rest of the album. */
export function TrackPlayButton({ album, index }: { album: Track[]; index: number }) {
  const { playPlaylist, currentTrack, isPlaying, togglePlay } = useAudioStore();
  const track = album[index];
  const isThis = currentTrack?.id === track.id;
  const playing = isThis && isPlaying;

  return (
    <button
      type="button"
      className="an-btn an-btn--primary track-play"
      onClick={() => (isThis ? togglePlay() : playPlaylist(album, index))}
      aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
    >
      {playing ? (
        <Pause className="h-4 w-4 fill-current" />
      ) : (
        <Play className="h-4 w-4 fill-current" />
      )}
      {playing ? 'Pause' : 'Play the song'}
    </button>
  );
}

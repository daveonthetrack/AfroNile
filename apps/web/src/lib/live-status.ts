import { prisma } from '@repo/database';
import type { LiveStatusResponse } from '@/modules/live/types';

/** A live track exists only when a persisted show state selects it. */
export async function readLiveStatus(): Promise<LiveStatusResponse | null> {
  const state = await prisma.eventState.findFirst({
    where: { currentSongId: { not: null } },
    orderBy: { updatedAt: 'desc' },
    include: {
      event: {
        include: {
          artist: {
            include: { albums: { include: { songs: { orderBy: { trackNumber: 'asc' } } } } },
          },
        },
      },
    },
  });
  if (!state) return null;
  const songs = state.event.artist.albums.flatMap((album) => album.songs);
  const index = songs.findIndex((song) => song.id === state.currentSongId);
  const song = songs[index];
  if (!song) return null;
  // A stale persisted state must not imply a performance is still happening.
  const elapsed = Math.floor((Date.now() - state.updatedAt.getTime()) / 1000);
  if (elapsed < 0 || elapsed > song.durationSeconds) return null;
  return {
    eventId: state.eventId,
    venueName: state.event.venueName,
    venueAddress: state.event.venueAddress,
    tourName: state.event.title,
    currentSong: {
      id: song.id,
      title: song.title,
      trackNumber: song.trackNumber,
      durationSeconds: song.durationSeconds,
      progressSeconds: elapsed,
    },
    setlistProgress: { current: index + 1, total: songs.length },
  };
}

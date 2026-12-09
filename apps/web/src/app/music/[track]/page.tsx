import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { prisma } from '@repo/database';
import { fitDescription, fitTitle, pageMetadata } from '@/lib/site';
import { TRACK_NOTES, splitFeaturing, trackSlug } from '@/lib/tracks';
import { breadcrumbSchema, recordingSchema } from '@/lib/structured-data';
import { JsonLd } from '@/components/shared/json-ld';
import { NextSteps } from '@/components/shared/next-steps';
import { TrackPlayButton } from './track-play-button';

export const revalidate = 300;

interface Props {
  params: { track: string };
}

/** Finds a song by its URL slug, along with its album and artist. */
async function findTrack(slug: string) {
  const artist = await prisma.artist.findFirst({ where: { slug: 'afronile' } });
  if (!artist) return null;
  const albums = await prisma.album.findMany({
    where: { artistId: artist.id },
    include: { songs: { orderBy: { trackNumber: 'asc' } } },
  });
  for (const album of albums) {
    const index = album.songs.findIndex((s) => trackSlug(s.title) === slug);
    if (index !== -1) return { artist, album, song: album.songs[index], index };
  }
  return null;
}

const formatTime = (sec: number) =>
  `${Math.floor(sec / 60)}:${(sec % 60).toString().padStart(2, '0')}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await findTrack(params.track);
  if (!found) return { title: 'Song not found | AfroNile', robots: { index: false } };
  const { song, album } = found;
  const { featuring } = splitFeaturing(song.title);
  const feat = featuring.length ? `, featuring ${featuring.join(' and ')},` : '';
  return pageMetadata(
    fitTitle([`${song.title} by AfroNile`, album.title]),
    fitDescription(
      `Listen to ${song.title.replace(/\s*\(.*\)$/, '')} by AfroNile${feat} from the album ${album.title}. Stream it free and get the vinyl.`,
    ),
    `/music/${trackSlug(song.title)}`,
    { absoluteTitle: true, image: album.coverImageUrl, type: 'music.song' },
  );
}

export default async function TrackPage({ params }: Props) {
  const found = await findTrack(params.track);
  if (!found) notFound();
  const { artist, album, song, index } = found;
  const slug = trackSlug(song.title);
  const notes = TRACK_NOTES[slug] ?? {};
  const { name, featuring } = splitFeaturing(song.title);

  const playlist = album.songs.map((s) => ({
    id: s.id,
    title: s.title,
    artistName: artist.stageName,
    coverImageUrl: album.coverImageUrl,
    audioUrl: s.audioUrl,
    durationSeconds: s.durationSeconds,
  }));
  const otherTracks = album.songs.filter((s) => s.id !== song.id);

  return (
    <div className="article track-page">
      <JsonLd
        data={[
          recordingSchema(song, album),
          breadcrumbSchema([
            { name: 'Music', path: '/music' },
            { name: song.title, path: `/music/${slug}` },
          ]),
        ]}
      />
      <Link href="/music" className="an-link an-link--back">
        <ArrowLeft className="h-4 w-4" />
        {album.title}
      </Link>

      <div className="track-hero">
        <Image
          width={240}
          height={240}
          unoptimized={!album.coverImageUrl.startsWith('/')}
          src={album.coverImageUrl}
          alt={`${album.title} album cover`}
          className="track-hero__cover"
        />
        <div>
          <p className="article__meta">
            Track {song.trackNumber} <span aria-hidden="true">·</span> {album.title}{' '}
            <span aria-hidden="true">·</span> {formatTime(song.durationSeconds)}
          </p>
          <h1>{name}</h1>
          <p className="track-hero__credit">
            {artist.stageName}
            {featuring.length > 0 && <> featuring {featuring.join(' & ')}</>}
          </p>
          <TrackPlayButton album={playlist} index={index} />
        </div>
      </div>

      <div className="article__body">
        {notes.meaning && (
          <>
            <h2>What “{name}” means</h2>
            <p>
              {notes.geez && <span lang="am">{notes.geez}</span>}
              {notes.geez && ' — '}
              {notes.meaning}.
            </p>
          </>
        )}
        {notes.story && (
          <>
            <h2>The story</h2>
            <p>{notes.story}</p>
          </>
        )}
        {notes.articleSlug && (
          <p>
            <Link href={`/news/${notes.articleSlug}`}>Read the full story behind {name}</Link>
          </p>
        )}

        <h2>From the album</h2>
        <p>
          {name} is track {song.trackNumber} of {album.songs.length} on{' '}
          <Link href="/music">{album.title}</Link>, AfroNile’s album of East African roots and
          global grooves. Hear it next to the rest of the record, or{' '}
          <Link href="/shop">get {album.title} on vinyl</Link>.
        </p>
        <ol className="track-others">
          {otherTracks.map((s) => (
            <li key={s.id}>
              <Link href={`/music/${trackSlug(s.title)}`}>{s.title}</Link>
            </li>
          ))}
        </ol>
      </div>

      <NextSteps
        guide={
          slug === 'felas-love' || slug.startsWith('africa-unite') ? 'east-african' : 'ethiopian'
        }
      />
    </div>
  );
}

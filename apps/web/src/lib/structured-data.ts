/**
 * schema.org JSON-LD builders. Render the results with <JsonLd />.
 * Keep these to facts the page actually shows; Google penalises markup that doesn't match the page.
 */
import { SOCIAL_LINKS } from '@/modules/live/constants';
import { site } from './site';
import { splitFeaturing, trackSlug } from './tracks';

const abs = (path: string) => new URL(path, site.url).toString();

/** "PT4M12S" for 252 seconds. */
export function isoDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `PT${m}M${s}S`;
}

export const GROUP_ID = `${site.url}/#group`;
export const WEBSITE_ID = `${site.url}/#website`;

/** A reference to the band, for use inside other objects. */
export const groupRef = { '@type': 'MusicGroup', '@id': GROUP_ID, name: site.name, url: site.url };

export function musicGroupSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'MusicGroup',
    '@id': GROUP_ID,
    name: site.name,
    alternateName: 'አፍሮናይል',
    slogan: site.tagline,
    url: site.url,
    logo: abs(site.logo),
    image: abs(site.image),
    description: site.description,
    genre: ['Ethio-jazz', 'Afrobeat', 'East African music', 'Funk', 'Soul'],
    email: site.email,
    sameAs: SOCIAL_LINKS.map((l) => l.href),
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: site.name,
    url: site.url,
    publisher: { '@id': GROUP_ID },
    inLanguage: 'en',
  };
}

interface SongInput {
  title: string;
  trackNumber: number;
  durationSeconds: number;
}

interface AlbumInput {
  title: string;
  coverImageUrl: string;
  releaseDate?: Date | string | null;
  songs: SongInput[];
}

export function recordingSchema(song: SongInput, album: AlbumInput, withContext = true) {
  const { featuring } = splitFeaturing(song.title);
  return {
    ...(withContext ? { '@context': 'https://schema.org' } : {}),
    '@type': 'MusicRecording',
    name: song.title,
    url: abs(`/music/${trackSlug(song.title)}`),
    position: song.trackNumber,
    duration: isoDuration(song.durationSeconds),
    byArtist: [groupRef, ...featuring.map((name) => ({ '@type': 'Person', name }))],
    inAlbum: { '@type': 'MusicAlbum', name: album.title, url: abs('/music') },
  };
}

export function albumSchema(album: AlbumInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MusicAlbum',
    name: album.title,
    url: abs('/music'),
    image: abs(album.coverImageUrl),
    byArtist: groupRef,
    albumProductionType: 'https://schema.org/StudioAlbum',
    albumReleaseType: 'https://schema.org/AlbumRelease',
    ...(album.releaseDate
      ? { datePublished: new Date(album.releaseDate).toISOString().slice(0, 10) }
      : {}),
    numTracks: album.songs.length,
    track: {
      '@type': 'ItemList',
      numberOfItems: album.songs.length,
      itemListElement: album.songs.map((s) => ({
        '@type': 'ListItem',
        position: s.trackNumber,
        item: recordingSchema(s, album, false),
      })),
    },
  };
}

interface EventInput {
  id: string;
  title: string;
  venueName: string;
  venueAddress: string;
  eventDate: Date | string;
}

interface TicketInput {
  priceCents: number;
  stockQuantity: number;
}

export function eventSchema(event: EventInput, ticket?: TicketInput | null) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MusicEvent',
    name: event.title,
    // ISO string with "Z": an exact instant, so the time zone is never ambiguous.
    startDate: new Date(event.eventDate).toISOString(),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: event.venueName,
      address: event.venueAddress,
    },
    image: [abs(site.image)],
    description: `${site.name} live at ${event.venueName}. ${site.tagline}`,
    performer: groupRef,
    organizer: { '@type': 'Organization', name: site.name, url: site.url },
    url: abs('/tour'),
    ...(ticket
      ? {
          offers: {
            '@type': 'Offer',
            url: abs('/tour'),
            price: (ticket.priceCents / 100).toFixed(2),
            priceCurrency: 'USD',
            availability:
              ticket.stockQuantity > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/SoldOut',
          },
        }
      : {}),
  };
}

interface ProductInput {
  title: string;
  sku: string;
  priceCents: number;
  stockQuantity: number;
  imageUrl?: string | null;
}

export function productSchema(p: ProductInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.title,
    sku: p.sku,
    brand: { '@type': 'Brand', name: site.name },
    ...(p.imageUrl ? { image: abs(p.imageUrl) } : {}),
    offers: {
      '@type': 'Offer',
      url: abs('/shop'),
      price: (p.priceCents / 100).toFixed(2),
      priceCurrency: 'USD',
      availability:
        p.stockQuantity > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };
}

interface ArticleInput {
  title: string;
  description: string;
  path: string;
  datePublished: Date | string;
  dateModified?: Date | string | undefined;
  image?: string;
  type?: 'Article' | 'NewsArticle';
}

export function articleSchema(a: ArticleInput) {
  return {
    '@context': 'https://schema.org',
    '@type': a.type ?? 'Article',
    headline: a.title,
    description: a.description,
    image: [abs(a.image ?? site.image)],
    datePublished: new Date(a.datePublished).toISOString(),
    dateModified: new Date(a.dateModified ?? a.datePublished).toISOString(),
    author: groupRef,
    publisher: { '@type': 'Organization', name: site.name, logo: abs(site.logo) },
    mainEntityOfPage: abs(a.path),
  };
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

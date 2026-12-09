/**
 * Editorial details for each song's page (/music/[track]).
 * Songs themselves come from the database; this file only adds words around them.
 * Fields left undefined are simply not shown.
 */

export interface TrackNotes {
  /** Plain-English meaning of the title. Only fill in when certain. */
  meaning?: string;
  /** Title in Ge'ez script, if it is an Amharic/Tigrinya word. */
  geez?: string;
  /** A few sentences from the band on how the song came together. */
  story?: string;
  /** Slug of a /news article about this song, once it exists. */
  articleSlug?: string;
}

/** "Chewata (ft. Befi Yad)" -> "chewata-ft-befi-yad" */
export function trackSlug(title: string): string {
  return title
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** "Chewata (ft. Befi Yad)" -> { name: "Chewata", featuring: ["Befi Yad"] } */
export function splitFeaturing(title: string): { name: string; featuring: string[] } {
  const match = title.match(/^(.*?)\s*\((?:ft\.?|feat\.?|featuring)\s+([^)]+)\)\s*$/i);
  if (!match) return { name: title.trim(), featuring: [] };
  return {
    name: match[1].trim(),
    featuring: match[2]
      .split(/\s*(?:,|&| and )\s*/)
      .map((s) => s.trim())
      .filter(Boolean),
  };
}

/** Keyed by trackSlug(song.title). */
export const TRACK_NOTES: Record<string, TrackNotes> = {
  'them-twin-rays': {
    // TODO: story
  },
  'ye-desta-enba': {
    meaning: 'Tears of joy',
    geez: 'የደስታ እንባ',
    // TODO: story (the band's own account of the song)
  },
  'africa-unite-ft-mickey-hasset': {
    // TODO: story — how the collaboration with Mickey Hasset came together
  },
  'ayy-fikir': {
    meaning: '“Fikir” means love',
    geez: 'ፍቅር',
  },
  'chewata-ft-befi-yad': {
    meaning: 'Play, fun and lively talk, the feeling of a good gathering',
    geez: 'ጨዋታ',
    // TODO: story with Befi Yad
  },
  accord: {},
  'fafqot-ft-ben': {
    // TODO: meaning of "Fafqot" in the band's words, and the story with Ben
  },
  'felas-love': {
    // TODO: story — the nod to Fela Kuti and Afrobeat
  },
  'nafqot-ft-liya': {
    meaning: 'Longing, missing someone dearly',
    geez: 'ናፍቆት',
  },
  'zemanay-ft-nhatty-man': {
    // TODO: meaning of "Zemanay" in the band's words, and the story with Nhatty Man
  },
};

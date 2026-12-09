import { describe, expect, it } from 'vitest';
import { splitFeaturing, trackSlug, TRACK_NOTES } from '../lib/tracks';
import { fitDescription, fitTitle } from '../lib/site';
import { isoDuration } from '../lib/structured-data';

const ALBUM = [
  'Them Twin Rays',
  'Ye Desta Enba',
  'Africa Unite (ft. Mickey Hasset)',
  'Ayy Fikir',
  'Chewata (ft. Befi Yad)',
  'Accord',
  'Fafqot (ft. Ben)',
  "Fela's Love",
  'Nafqot (ft. Liya)',
  'Zemanay (ft. Nhatty Man)',
];

describe('track slugs', () => {
  it('makes clean, unique URLs for every song on THE NEW WAVE', () => {
    const slugs = ALBUM.map(trackSlug);
    expect(slugs).toContain('chewata-ft-befi-yad');
    expect(slugs).toContain('felas-love');
    expect(new Set(slugs).size).toBe(ALBUM.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('has a notes entry for every song', () => {
    for (const title of ALBUM) expect(TRACK_NOTES).toHaveProperty(trackSlug(title));
  });
});

describe('splitFeaturing', () => {
  it('separates the featured artist from the song name', () => {
    expect(splitFeaturing('Zemanay (ft. Nhatty Man)')).toEqual({
      name: 'Zemanay',
      featuring: ['Nhatty Man'],
    });
    expect(splitFeaturing('Accord')).toEqual({ name: 'Accord', featuring: [] });
  });
});

describe('meta tag lengths', () => {
  it('keeps titles to 60 characters by dropping trailing parts', () => {
    expect(fitTitle(['Short', 'AfroNile'])).toBe('Short | AfroNile');
    const long = fitTitle(['Africa Unite (ft. Mickey Hasset) by AfroNile', 'THE NEW WAVE']);
    expect(long.length).toBeLessThanOrEqual(60);
  });

  it('keeps descriptions to 155 characters at a word boundary', () => {
    const d = fitDescription('word '.repeat(80));
    expect(d.length).toBeLessThanOrEqual(155);
    expect(d.endsWith('…')).toBe(true);
  });
});

it('formats ISO 8601 durations', () => {
  expect(isoDuration(252)).toBe('PT4M12S');
});

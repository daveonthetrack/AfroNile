/**
 * Outside press coverage of AfroNile's artists, shown on /news under "In the press".
 *
 * Every entry was checked on the original page (outlet, headline, date). Summaries are
 * our own words; the cards link out to the full article. Headlines are kept exactly as
 * published, typos included.
 */
export type PressArtist = 'Dave On The Track' | 'Selamino';

export interface PressItem {
  outlet: string;
  headline: string;
  url: string;
  /** ISO date as shown on the source page; omitted when the page shows none. */
  date?: string;
  /** Shown in place of the date when there is none (e.g. "Profile"). */
  kind?: string;
  artist: PressArtist;
  summary: string;
}

export const PRESS: PressItem[] = [
  {
    outlet: 'NTS Radio',
    headline: 'An Ibex Band Special: In Conversation',
    url: 'https://www.nts.live/shows/an-ibex-band-special/episodes/an-ibex-band-special-in-conversation-7th-august-2025',
    date: '2025-08-07',
    artist: 'Selamino',
    summary:
      'An hour-long radio special in which Selamino and bassist Giovanni Rico talk through the story of Ibex and their 1976 album Stereo Instrumental Music.',
  },
  {
    outlet: 'Addis Fortune',
    headline: 'Roha Band Creates a Legacy Carved in Stone',
    url: 'https://addisfortune.news/roha-band-creates-a-legacy-carved-in-stone',
    date: '2025-01-18',
    artist: 'Selamino',
    summary:
      'A look back at the Roha Band and the music it left behind, naming Selamino among its core members and tracing his start to a church quartet.',
  },
  {
    outlet: 'DCist',
    headline: 'Two Local Ethiopian Jazz Greats Have New Albums',
    url: 'https://dcist.com/story/20/04/30/two-local-ethiopian-jazz-greats-have-new-albums',
    date: '2020-04-30',
    artist: 'Selamino',
    summary:
      'Covers Grace, the album Selamino released in January 2020 reworking songs from the Ibex and Roha years, and his regular trio nights in the DC area.',
  },
  {
    outlet: 'Loline Mag',
    headline: 'Dave On The Track - Interview With Loline Mag',
    url: 'https://www.lolinemag.com/article/dave-on-the-track-interview-with-loline-mag',
    date: '2022-12-27',
    artist: 'Dave On The Track',
    summary:
      'An interview about growing up in Jeddah, finding music alongside his studies and the success of "Barro" with Zee Abel, with an album in the works.',
  },
  {
    outlet: 'Rock NYC',
    headline: 'Ethiopian Guitarist Selam Woldemarian On 40 Years At The Top Of East African Soul Music',
    url: 'https://rocknyc.live/ethiopian-guitarist-selam-woldemarian-on-40-years-at-the-top-of-east-african-soul-music.html',
    date: '2012-08-03',
    artist: 'Selamino',
    summary:
      'A career conversation written after his SummerStage solo, from church groups in Asmara to Ibex, Roha and his years in Washington, DC.',
  },
  {
    outlet: 'Tadias Magazine',
    headline: 'Ethiopia at Summer Stage NYC: Q & A With Guitarist Selam Woldemariam',
    url: 'http://www.tadias.com/06/26/2012/ethiopia-at-summerstage-nyc-q-a-with-guitarist-selam-woldemariam/',
    date: '2012-06-26',
    artist: 'Selamino',
    summary:
      "A Q&A ahead of Selamino's New York SummerStage dates with Tomás Doncker's The Power of the Trinity, a musical tribute to Ethiopia's resistance in WWII.",
  },
  {
    outlet: 'Music In Africa',
    headline: 'Dave on the Track',
    url: 'https://www.musicinafrica.net/directory/dave-track',
    kind: 'Artist profile',
    artist: 'Dave On The Track',
    summary:
      'Directory profile of the producer, DJ and audio engineer: co-founder of AfroNile, Recording Academy member, with his releases and remixes.',
  },
];

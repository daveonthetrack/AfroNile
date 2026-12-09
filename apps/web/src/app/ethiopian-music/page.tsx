import Link from 'next/link';
import { pageMetadata } from '@/lib/site';
import { GuideLayout, type GuideFaq } from '@/components/shared/guide';

/*
 * Pillar page: "Ethiopian Music: From Qenet to the New Wave".
 * See docs/seo-strategy.md §2. Lines marked VERIFY should be checked by a musician
 * or a reliable source before this page goes live.
 */

const PATH = '/ethiopian-music';
const TITLE = 'Ethiopian Music: From Qenet to the New Wave';
const DESCRIPTION =
  "The four qenet scales, the krar and masenqo, the Golden Age and Ethio-jazz: a fan's guide to Ethiopian music, old and new, with songs to hear.";

export const metadata = pageMetadata(`${TITLE} | AfroNile`, DESCRIPTION, PATH, {
  absoluteTitle: true,
  type: 'article',
});

const FAQS: GuideFaq[] = [
  {
    q: 'What scale is Ethiopian music in?',
    a: 'Most Ethiopian songs use one of four five-note modes, together called qenet: Tizita, Bati, Ambassel and Anchihoye. Tizita and Bati each have a major and a minor form.',
  },
  {
    q: 'What does Tizita mean?',
    a: 'Tizita (ትዝታ) means memory or nostalgia. It is the name of the best-known Ethiopian mode and of a whole family of songs about longing and remembering.',
  },
  {
    q: 'What is a krar?',
    a: 'The krar is a five- or six-string lyre with a bowl-shaped body. It is the everyday string instrument of Ethiopian and Eritrean music, played solo, with singers and, today, often amplified in bands.',
  },
  {
    q: 'What is Ethio-jazz and who started it?',
    a: 'Ethio-jazz sets Ethiopian modes over jazz harmony and Latin and funk grooves. It was pioneered by the vibraphonist and arranger Mulatu Astatke from the late 1960s.',
  },
  {
    q: 'What is the Golden Age of Ethiopian music?',
    a: "It is the period from the late 1960s to the mid-1970s when Addis Ababa's clubs, hotel bands and small record labels produced a wave of modern Ethiopian soul, funk and jazz, before the 1974 revolution and its curfews brought it to an end.",
  },
  {
    q: 'What is Habesha music?',
    a: 'Habesha is a name many Ethiopians and Eritreans use for themselves. Habesha music usually means the shared popular and traditional music of that culture: Amharic and Tigrinya songs, eskista and guayla dance music, and modern pop built on the qenet.',
  },
  {
    q: 'What is eskista?',
    a: 'Eskista (እስክስታ) is the Ethiopian shoulder dance: fast, rhythmic movements of the shoulders, neck and chest, danced at weddings, parties and concerts.',
  },
];

const SECTIONS = [
  { id: 'qenet', label: 'What is qenet? The four scales' },
  { id: 'instruments', label: 'The instruments' },
  { id: 'golden-age', label: 'The Golden Age' },
  { id: 'ethio-jazz', label: 'Ethio-jazz' },
  { id: 'diaspora', label: 'Diaspora and the modern sound' },
  { id: 'afronile', label: 'Where AfroNile fits' },
  { id: 'listen', label: 'Start listening' },
];

export default function EthiopianMusicPage() {
  return (
    <GuideLayout
      title={TITLE}
      description={DESCRIPTION}
      path={PATH}
      eyebrow="A guide by AfroNile"
      datePublished="2026-12-08"
      guide="ethiopian"
      sections={SECTIONS}
      faqs={FAQS}
      lead={
        <p>
          Ethiopian music sounds like nowhere else. It is built on its own five-note modes, played
          on instruments from the Ethiopian highlands, and it had a famous Golden Age in the
          nightclubs of Addis Ababa. This guide takes you from the four qenet to Ethio-jazz to
          today’s new wave, so you know what to listen for.
        </p>
      }
    >
      <h2 id="qenet">What is qenet? The four Ethiopian scales</h2>
      <p>
        <strong>Qenet</strong> (ቅኝት) is the Ethiopian system of musical modes. Whether a song is
        sung in church, at a wedding or in a nightclub, it usually sits in one of four main modes,
        and each uses five notes. Musicians talk about them the way jazz players talk about keys:
        each has its own mood. Exact tunings vary between musicians and regions, so think of them as
        families rather than fixed scales.
      </p>
      <h3>Tizita (ትዝታ)</h3>
      <p>
        The best-known mode. The word means memory or nostalgia, and Tizita is also the name of a
        whole family of songs about longing and remembering. It is heard in major and minor forms.
        If you only learn one mode, learn this one.
        {/* TODO: link to the "Tizita scale explained" article once it is published. */}
      </p>
      <h3>Bati (ባቲ)</h3>
      <p>
        Named after the town of Bati in the Wollo region. Like Tizita, it has major and minor forms,
        and it is common in both traditional and modern songs.
      </p>
      <h3>Ambassel (አምባሰል)</h3>
      {/* VERIFY: naming origin and character description with a musician. */}
      <p>
        Named after the Ambassel area, also in Wollo. Its intervals give it a distinct, serious
        colour that is easy to recognise once you have heard it a few times.
      </p>
      <h3>Anchihoye (አንቺሆዬ)</h3>
      {/* VERIFY: description of Anchihoye's intervals. */}
      <p>
        The most unusual of the four to ears raised on Western scales, with wider and narrower steps
        than a major or minor scale. It gives songs a tense, searching sound.
      </p>

      <h2 id="instruments">The instruments</h2>
      <p>
        Many of these were carried from town to town by <strong>azmaris</strong>, singer-musicians
        known for quick, witty, improvised verses. You can still hear azmaris in Addis Ababa’s
        azmari bets (music houses) today.
      </p>
      <h3>Krar</h3>
      <p>
        A five- or six-string lyre with a bowl-shaped body. It is the everyday string instrument of
        Ethiopian and Eritrean music, and today it is often amplified and played in bands.
      </p>
      <h3>Masenqo</h3>
      <p>
        A one-string fiddle played with a bow, with a diamond-shaped body. In an azmari’s hands it
        follows and answers the voice.
      </p>
      <h3>Washint</h3>
      <p>
        An end-blown bamboo flute with a breathy, bright sound, long linked to highland herders.
      </p>
      <h3>Kebero</h3>
      <p>
        A large hand drum played in Orthodox church ceremonies and at celebrations. Its deep pulse
        drives the dance.
      </p>
      <h3>Begena</h3>
      <p>
        A large lyre with a deep, buzzing tone, played for prayer and reflection rather than
        parties.
      </p>

      <h2 id="golden-age">The Golden Age (late 1960s to mid-1970s)</h2>
      <p>
        From the late 1960s, Addis Ababa had a thriving nightlife. Army, police and hotel orchestras
        trained a generation of players. Singers such as <strong>Tilahun Gessesse</strong>,{' '}
        <strong>Mahmoud Ahmed</strong>, <strong>Alemayehu Eshete</strong>,{' '}
        <strong>Hirut Bekele</strong> and <strong>Bizunesh Bekele</strong> recorded with horn-heavy
        bands. Saxophonist <strong>Getatchew Mekurya</strong> made his own raw, powerful sound, and
        groups like the <strong>Walias Band</strong> and <strong>Ibex Band</strong> filled the
        clubs. Small independent labels released hundreds of singles.
      </p>
      <p>
        It ended with the 1974 revolution. The military government (the Derg) brought in curfews and
        tight control, the clubs closed early or for good, and many musicians eventually left the
        country.
      </p>
      <h3>How the world heard it later</h3>
      {/* VERIFY: series start year (commonly given as 1997). */}
      <p>
        From the late 1990s, the <em>Éthiopiques</em> CD series from the French label Buda Musique,
        compiled by Francis Falceto, brought these recordings to listeners around the world.
      </p>

      <h2 id="ethio-jazz">Ethio-jazz</h2>
      <p>
        <strong>Ethio-jazz</strong> sets Ethiopian modes over jazz harmony and Latin and funk
        grooves. It was pioneered by <strong>Mulatu Astatke</strong>, a vibraphonist and arranger
        who studied music in Britain and the United States before returning to Addis Ababa. His
        music reached a new generation when it was used in Jim Jarmusch’s 2005 film{' '}
        <em>Broken Flowers</em>, and it has influenced bands and producers around the world ever
        since.
      </p>

      <h2 id="diaspora">Diaspora and the modern sound</h2>
      <p>
        From the late 1970s onwards, many Ethiopians and Eritreans built new lives abroad, and the
        music went with them. Washington, DC became home to one of the largest Ethiopian communities
        outside Ethiopia, with its own restaurants, clubs and concert scene.
      </p>
      {/* VERIFY: artist details below. */}
      <p>
        Singers such as <strong>Aster Aweke</strong> and <strong>Gigi</strong> (Ejigayehu Shibabaw)
        took the sound to new audiences, and <strong>Hailu Mergia</strong>, the Walias Band
        keyboardist who later settled in the Washington area, found a new global audience when his
        old recordings were reissued. A new generation of producers now mixes the qenet with
        Afrobeat, hip-hop, R&amp;B and electronic music.
      </p>
      <h3>Eritrean music alongside it</h3>
      <p>
        Eritrean music shares the krar and kebero and has its own songs in Tigrinya, Tigre and other
        languages, along with dances like the circling <strong>guayla</strong>. Read more in{' '}
        <Link href="/east-african-music">our guide to East African music</Link>.
      </p>

      <h2 id="afronile">Where AfroNile fits: THE NEW WAVE</h2>
      {/* TODO: add which qenet one or two tracks are built on, in the band's words. */}
      <p>
        AfroNile is an East African artist project from the DC area. On{' '}
        <Link href="/music">THE NEW WAVE</Link>, Amharic titles and Habesha feeling meet modern
        grooves drawn from Afrobeat, funk and soul. Start with these:
      </p>
      <ul>
        <li>
          <Link href="/music/ye-desta-enba">Ye Desta Enba</Link>: “tears of joy”.
        </li>
        <li>
          <Link href="/music/nafqot-ft-liya">Nafqot (ft. Liya)</Link>: a song named for longing.
        </li>
        <li>
          <Link href="/music/chewata-ft-befi-yad">Chewata (ft. Befi Yad)</Link>: named for the joy
          of a good gathering.
        </li>
      </ul>
      <p>
        <Link href="/shop">Get THE NEW WAVE on vinyl</Link> or{' '}
        <Link href="/tour">see AfroNile live</Link>.
      </p>

      <h2 id="listen">Start listening</h2>
      {/* VERIFY: titles and volume numbers before publishing. */}
      <ul>
        <li>
          <em>Éthiopiques Vol. 4: Ethio Jazz &amp; Musique Instrumentale, 1969–1974</em>: Mulatu
          Astatke
        </li>
        <li>
          <em>Éthiopiques Vol. 7: Erè Mèla Mèla</em>: Mahmoud Ahmed
        </li>
        <li>
          <em>Moa Anbessa</em>: Getatchew Mekurya with The Ex
        </li>
        <li>
          <Link href="/music">THE NEW WAVE</Link>: AfroNile
        </li>
      </ul>
    </GuideLayout>
  );
}

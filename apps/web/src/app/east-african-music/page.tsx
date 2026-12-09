import Link from 'next/link';
import { pageMetadata } from '@/lib/site';
import { GuideLayout, type GuideFaq } from '@/components/shared/guide';

/*
 * Pillar page: "East African Music: Sounds of the Region".
 * See docs/seo-strategy.md §2. Lines marked VERIFY should be checked before this page goes live.
 */

const PATH = '/east-african-music';
const TITLE = 'East African Music: Sounds of the Region';
const DESCRIPTION =
  'From Ethiopia and Eritrea to Kenya, Tanzania and Uganda: a guide to Benga, Taarab, Bongo Flava, Genge and how they meet Afrobeat today.';

export const metadata = pageMetadata(`${TITLE} | AfroNile`, DESCRIPTION, PATH, {
  absoluteTitle: true,
  type: 'article',
});

const FAQS: GuideFaq[] = [
  {
    q: 'What music is popular in East Africa?',
    a: 'It depends on the country: Ethiopian and Eritrean pop built on their own modes, Bongo Flava and Singeli in Tanzania, Gengetone and Benga in Kenya, and Afropop and dancehall in Uganda, alongside Afrobeats and Congolese rumba across the region.',
  },
  {
    q: 'What is Bongo Flava?',
    a: 'Bongo Flava is Tanzanian popular music in Swahili. It grew out of hip-hop and R&B in Dar es Salaam in the 1990s and is now the country’s main pop sound.',
  },
  {
    q: 'What is Benga?',
    a: 'Benga is Kenyan guitar dance music that grew up among Luo musicians in the 1960s, with fast, bright guitar lines and a bouncing bass.',
  },
  {
    q: 'What is the difference between Afrobeat and Afrobeats?',
    a: 'Afrobeat is the 1970s Nigerian sound of Fela Kuti and Tony Allen: long, horn-driven, political grooves. Afrobeats is the much newer umbrella name for West African pop from the 2000s onwards.',
  },
  {
    q: 'What is Taarab?',
    a: 'Taarab is sung Swahili poetry from Zanzibar and the East African coast, played by orchestras or small groups and shaped by Arabic, Indian and African music.',
  },
  {
    q: 'What is guayla?',
    a: 'Guayla is Eritrean (and Tigrayan) dance music and the circling dance that goes with it, driven by krar, kebero and handclaps.',
  },
];

const SECTIONS = [
  { id: 'ethiopia', label: 'Ethiopia' },
  { id: 'eritrea', label: 'Eritrea' },
  { id: 'somalia', label: 'Somalia' },
  { id: 'sudan', label: 'Sudan' },
  { id: 'kenya', label: 'Kenya' },
  { id: 'tanzania', label: 'Tanzania' },
  { id: 'uganda', label: 'Uganda' },
  { id: 'afrobeat', label: 'Where it meets Afrobeat today' },
];

export default function EastAfricanMusicPage() {
  return (
    <GuideLayout
      title={TITLE}
      description={DESCRIPTION}
      path={PATH}
      eyebrow="A guide by AfroNile"
      datePublished="2026-12-08"
      guide="east-african"
      sections={SECTIONS}
      faqs={FAQS}
      lead={
        <p>
          East Africa isn’t one sound. It’s Amharic and Tigrinya song built on their own modes,
          Swahili poetry from the coast, Somali and Sudanese pop, Kenyan guitar music and Tanzanian
          rap. Here’s the region country by country, and how it all meets Afrobeat today.
        </p>
      }
    >
      <h2 id="ethiopia">Ethiopia</h2>
      <p>
        Ethiopian music runs on its own five-note modes, the <strong>qenet</strong>, and on
        instruments like the krar, masenqo and kebero. It had a Golden Age in Addis Ababa’s clubs in
        the late 1960s and early 1970s, gave the world <strong>Ethio-jazz</strong> through Mulatu
        Astatke, and dances to the shoulder-shaking <strong>eskista</strong>. The full story is in{' '}
        <Link href="/ethiopian-music">our guide to Ethiopian music</Link>.
      </p>

      <h2 id="eritrea">Eritrea</h2>
      <p>
        Eritrean music shares the krar and kebero with Ethiopia and has its own songs in Tigrinya,
        Tigre and the country’s other languages. Its best-known dance music is{' '}
        <strong>guayla</strong>: rolling rhythms, handclaps and dancers moving in a circle. Asmara
        has a long history of modern bands, and the diaspora keeps the sound alive at weddings and
        festivals worldwide.
      </p>

      <h2 id="somalia">Somalia</h2>
      {/* VERIFY: band and singer names. */}
      <p>
        In the 1970s and 1980s, Mogadishu had a lively music scene where Somali melodies met funk,
        soul and reggae. Bands such as <strong>Iftin Band</strong> and <strong>Dur-Dur Band</strong>
        , the national <strong>Waaberi</strong> ensemble and singers like{' '}
        <strong>Maryam Mursal</strong> made a sound that has found new fans through recent reissues.
      </p>

      <h2 id="sudan">Sudan</h2>
      {/* VERIFY: artist descriptions. */}
      <p>
        Sudanese song also uses five-note scales, which gives it a family resemblance to Ethiopian
        music. From the 1960s, stars like <strong>Mohammed Wardi</strong> and{' '}
        <strong>Sharhabil Ahmed</strong> built a modern Sudanese sound with guitars, horns and big
        bands, loved across the Horn of Africa.
      </p>

      <h2 id="kenya">Kenya</h2>
      <h3>Benga</h3>
      <p>
        Benga grew up among Luo musicians in the 1960s, carrying the patterns of the traditional
        nyatiti lyre onto electric guitar over a bouncing bass. <strong>D.O. Misiani</strong> and
        his band <strong>Shirati Jazz</strong> are among its best-known names.
      </p>
      <h3>Genge and Gengetone</h3>
      <p>
        <strong>Genge</strong> is Nairobi hip-hop in Sheng, the city’s street slang, from the early
        2000s. In the late 2010s a rowdier, party-focused wave called <strong>Gengetone</strong>{' '}
        took over Kenyan clubs and phones. Congolese rumba has also been a huge influence on Kenyan
        dance music for decades.
      </p>

      <h2 id="tanzania">Tanzania</h2>
      <h3>Taarab</h3>
      <p>
        Taarab is sung Swahili poetry from Zanzibar and the coast, shaped by Arabic, Indian and
        African music. Singers like <strong>Siti binti Saad</strong>, one of the first East Africans
        to record, and later <strong>Bi Kidude</strong> made it famous.
      </p>
      <h3>Bongo Flava</h3>
      <p>
        Born in Dar es Salaam in the 1990s from hip-hop and R&amp;B, Bongo Flava is Tanzanian pop in
        Swahili and one of the biggest sounds in the region today.
      </p>
      <h3>Singeli</h3>
      <p>
        A very fast, high-energy style from the street parties of Dar es Salaam that has reached
        clubs and festivals far beyond Tanzania.
      </p>

      <h2 id="uganda">Uganda</h2>
      <p>
        <strong>Kadongo Kamu</strong> (“one small guitar”) is Ugandan storytelling song with a
        single acoustic guitar. Modern Ugandan pop mixes Afropop and dancehall, and the{' '}
        <strong>Nyege Nyege</strong> festival in Jinja has become a meeting point for electronic and
        experimental music from across the region.
      </p>

      <h2 id="afrobeat">Where it meets Afrobeat today</h2>
      <p>
        Two words often get mixed up. <strong>Afrobeat</strong> is the 1970s Lagos sound of Fela
        Kuti and drummer Tony Allen: long, horn-driven, political grooves.{' '}
        <strong>Afrobeats</strong> is the much newer name for West African pop from the 2000s
        onwards. East African artists today borrow from both, along with amapiano, hip-hop and
        R&amp;B, and add their own scales, languages and dances.
      </p>
      {/* TODO: confirm with the band how they describe Fela's Love. */}
      <p>
        That meeting point is where AfroNile lives. Hear it in{' '}
        <Link href="/music/felas-love">Fela’s Love</Link>, our nod to Afrobeat, and in{' '}
        <Link href="/music/africa-unite-ft-mickey-hasset">Africa Unite (ft. Mickey Hasset)</Link>.{' '}
        <Link href="/music">Stream THE NEW WAVE</Link> or <Link href="/shop">get it on vinyl</Link>.
      </p>
    </GuideLayout>
  );
}

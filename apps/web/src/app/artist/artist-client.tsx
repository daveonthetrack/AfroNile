'use client';

import Image from 'next/image';

import React from 'react';
import { Quote, ExternalLink } from 'lucide-react';

interface ArtistClientProps {
  artist: {
    id: string;
    stageName: string;
    bio: string | null;
    socialLinks: Record<string, string> | null;
  };
}

const FALLBACK_CHAPTERS = [
  {
    number: '01',
    title: 'The Maestro',
    subtitle: 'Who is Selamino?',
    content: (
      <div className="space-y-4">
        <p>
          Selam Seyoum Woldemariam, affectionately known as &quot;Selamino,&quot; is a legendary
          Ethiopian guitarist and a pivotal figure in the development of modern Ethiopian music.
          With a career spanning over five decades, he is celebrated for his distinctive playing
          style that blends traditional Ethiopian melodies with influences from rock, jazz, and
          funk.
        </p>
        <p>
          Selamino rose to prominence as a key member of the influential Ibex Band, which later
          became the Roha Band; one of the most iconic groups in Ethiopian music history. Through
          his work with Roha and other collaborations, Selamino played an integral role in creating
          the &quot;Ethiopian groove&quot; that defined the country&apos;s golden age of music in
          the 1970s and 1980s.
        </p>
        <p>
          Beyond his work as a performer, Selamino has also contributed to the preservation and
          evolution of Ethiopian music. His guitar work has graced countless classic recordings,
          collaborating with renowned vocalists such as Mahmoud Ahmed, Aster Aweke, and Tilahun
          Gessesse. Selamino’s mastery of the instrument, coupled with his ability to seamlessly
          bridge Ethiopia’s rich musical heritage with contemporary sounds, has made him a beloved
          figure both at home and among the global Ethiopian diaspora. Even as the music scene has
          evolved, Selamino continues to inspire new generations of musicians with his timeless
          artistry and dedication to keeping Ethiopian music alive.
        </p>
      </div>
    ),
  },
  {
    number: '02',
    title: 'The Prodigious Producer',
    subtitle: 'Who is Dave On The Track?',
    content: (
      <div className="space-y-4">
        <p>
          Dawit Hagos, known as Dave On The Track, is a music producer, multi-instrumentalist, DJ,
          and audio engineer. His work brings together East African influences, live
          instrumentation, and modern production.
        </p>
        <p>
          He has spent years shaping a sound that is detailed, energetic, and open to different
          rhythms and ideas. Whether he is producing, arranging, or working behind the decks, the
          focus stays on making music that feels honest and alive.
        </p>
        <p>
          Dave is a Recording Academy member in the DC Chapter and uses his platform to help bring
          East African music to wider audiences. He is focused on creating work that respects where
          he comes from while continuing to move forward.
        </p>
      </div>
    ),
  },
  {
    number: '03',
    title: 'The AfroNile Experience',
    subtitle: 'The story of AfroNile',
    content: (
      <div className="space-y-4">
        <p>
          AfroNile is a story of resilience, rebirth, and the power of music to bridge generations.
          Formed by Selamino and Dave On The Track, AfroNile embodies the perfect balance of
          tradition and innovation.
        </p>
        <p>
          Their journey began in the basement studio of Dave’s sister on Accord Drive in Potomac, a
          humble yet transformative space where creativity flourished. For nearly a year, they
          immersed themselves in music, dedicating over 10 hours a day to composing, experimenting,
          and pushing the boundaries of sound. It was in this cocoon of dedication that AfroNile was
          born, emerging with a unique sonic identity that blends deep musical roots with modern
          production techniques.
        </p>
        <p>
          Through countless challenges, the difficulty of assembling a like-minded band, and the
          ever-evolving technological landscape, AfroNile remains undeterred. Rather than resisting
          change, they embrace it, using technology as a tool to elevate their artistry. Their story
          is a reminder to musicians everywhere: no matter the obstacles, passion and perseverance
          will always find a way.
        </p>
        <p>
          With a 70-year-old musician and a young, tech-savvy 30-year-old, their combined years
          divided by two symbolize the essence of AfroNile; an age of 50. Blending the wisdom of the
          past with the creativity of the present, AfroNile is a movement. It is hope. And like the
          legendary Ibex Band & Roha Band before them, their perseverance is destined to pay off.
        </p>
      </div>
    ),
  },
];

function buildChaptersFromBio(bio: string | null) {
  if (!bio?.trim()) return FALLBACK_CHAPTERS;
  return [
    ...FALLBACK_CHAPTERS.slice(0, 2),
    {
      number: '03',
      title: 'The AfroNile story',
      subtitle: 'In our own words',
      content: (
        <div className="space-y-4">
          {bio.split(/\n\s*\n/).map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      ),
    },
  ];
}

const SOCIAL_LABELS: Record<string, string> = {
  spotify: 'Spotify',
  apple: 'Apple Music',
  appleMusic: 'Apple Music',
  instagram: 'Instagram',
  youtube: 'YouTube',
  facebook: 'Facebook',
  twitter: 'Twitter',
  tiktok: 'TikTok',
};

const BIOGRAPHY_IMAGES: Record<string, { src: string; alt: string }> = {
  '01': { src: '/selamino-biography.jpg', alt: 'Selamino' },
  '02': { src: '/dave-on-the-track-biography.jpg', alt: 'Dave On The Track' },
};

export function ArtistClient({ artist }: ArtistClientProps) {
  const chapters = buildChaptersFromBio(artist.bio);
  const socialEntries = Object.entries(artist.socialLinks || {}).filter(
    ([, url]) => typeof url === 'string' && url.startsWith('http'),
  );

  return (
    <div className="about-page">
      <section className="about-hero">
        <Image
          src="/Hero.jpg"
          alt="Selamino and Dave On The Track — AfroNile"
          fill
          priority
          sizes="100vw"
          className="about-hero__photo"
        />
        <div className="about-hero__shade" aria-hidden="true" />
        <div className="about-wrap about-hero__content">
          <p className="an-kicker">
            <span className="an-dot" /> {artist.stageName} / Selamino + Dave On The Track
          </p>
          <h1>
            <span>Two stories.</span>
            <em>One frequency.</em>
          </h1>
          <div className="about-hero__foot">
            <p>
              {artist.bio
                ?.split(/\n\s*\n/)[0]
                ?.replace(/^(.{0,200})(\s.*)?$/s, (_, head, rest) => (rest ? `${head}…` : head)) ||
                'Ethiopian musical heritage and modern production meet in the music of Selamino and Dave On The Track.'}
            </p>
            {socialEntries.length > 0 && (
              <div className="about-socials">
                {socialEntries.map(([key, url]) => (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="an-btn an-btn--ghost an-btn--sm"
                  >
                    {SOCIAL_LABELS[key] || key}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="about-wrap about-chapters">
        {chapters.map((chap) => {
          const biographyImage = BIOGRAPHY_IMAGES[chap.number];

          return (
            <article key={chap.number} className="about-chapter">
              <span className="an-index">{chap.number}</span>
              <div className="about-chapter__body">
                <p className="an-kicker">{chap.subtitle}</p>
                <h2>{chap.title}</h2>
                <div className="about-chapter__text">{chap.content}</div>
              </div>
              {biographyImage && (
                <figure className="an-portrait about-chapter__photo">
                  <Image
                    width={560}
                    height={700}
                    unoptimized={!biographyImage.src.startsWith('/')}
                    src={biographyImage.src}
                    alt={biographyImage.alt}
                  />
                </figure>
              )}
            </article>
          );
        })}
      </section>

      <section className="about-quote">
        <div className="about-wrap">
          <Quote className="h-10 w-10" aria-hidden="true" />
          <p>
            &ldquo;Every one has a gift, and the way we express it is through a skill set.&rdquo;
          </p>
          <span className="an-kicker">— AfroNile</span>
        </div>
      </section>
    </div>
  );
}

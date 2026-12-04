import { pageMetadata, site } from '@/lib/site';
import Link from 'next/link';
import Image from 'next/image';
import { EditorialHeader } from '@/components/shared/editorial-header';
export const metadata = pageMetadata(
  'Booking & Contact',
  'Book AfroNile for festivals, venues and private events. Contact the group for press and collaborations.',
  '/contact',
);
export default function ContactPage() {
  return (
    <div className="contact-page">
      <EditorialHeader
        eyebrow="Bookings / Press / Collaborations"
        title="Your stage."
        accent="Our soul."
        description="Bring AfroNile’s blend of Ethiopian heritage, Afrobeat, funk, soul and jazz to your next event."
      />
      <div className="contact-grid">
        <div className="contact-photo">
          <Image
            src="/Hero.jpg"
            alt="AfroNile — available for booking inquiries"
            width={800}
            height={1000}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="contact-details">
          <section className="contact-card contact-card--primary">
            <h2>Booking, press & collaborations</h2>
            <p>
              Include your event date, city, venue, expected audience, budget and a contact number.
              We’ll follow up on availability and details.
            </p>
            <a
              className="an-btn an-btn--primary"
              href={`mailto:${site.email}?subject=AfroNile%20booking%20inquiry`}
            >
              Start a booking inquiry
            </a>
            <a className="contact-email" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </section>
          <section className="contact-card">
            <h2>Explore the sound</h2>
            <p>
              <Link href="/music">Listen to the music</Link> or{' '}
              <Link href="/#watch">watch AfroNile perform</Link>.
            </p>
          </section>
          <section className="contact-card">
            <h2>Stay connected</h2>
            <p>
              <Link href="/artist">Find our social and streaming profiles</Link>. Mailing-list
              signup is coming soon.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

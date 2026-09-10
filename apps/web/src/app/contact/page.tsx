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
          <h2>Booking, press & collaborations</h2>
          <p>
            <a href={`mailto:${site.email}?subject=AfroNile%20booking%20inquiry`}>{site.email}</a>
          </p>
          <p>
            For booking inquiries, include your event date, city, venue, expected audience, budget
            and a contact number. We’ll discuss availability and the details with you.
          </p>
          <a
            className="button-primary"
            href={`mailto:${site.email}?subject=AfroNile%20booking%20inquiry`}
          >
            Start a booking inquiry ↗
          </a>
          <h2>Explore the sound</h2>
          <p>
            <Link href="/music">Listen to the music</Link> or{' '}
            <Link href="/#watch">watch AfroNile perform</Link>.
          </p>
          <h2>Stay connected</h2>
          <p>
            <Link href="/artist">Find our social and streaming profiles</Link>. Mailing-list signup
            is coming soon.
          </p>
        </div>
      </div>
    </div>
  );
}

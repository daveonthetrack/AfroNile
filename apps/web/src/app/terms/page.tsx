import { pageMetadata, site } from '@/lib/site';
export const metadata = pageMetadata(
  'Terms of Use',
  'AfroNile website terms and contact information.',
  '/terms',
);
export default function TermsPage() {
  return (
    <article className="policy-content">
      <p className="eyebrow">Website information</p>
      <h1>Terms of use</h1>
      <p>Publication pending: AfroNile’s complete terms of use are being prepared.</p>
      <p>
        For questions about using the site, purchases, music licensing or event arrangements,
        contact <a href={`mailto:${site.email}`}>{site.email}</a> before proceeding.
      </p>
      <p>
        Booking inquiries do not confirm an engagement. Availability and event details must be
        agreed directly with AfroNile.
      </p>
    </article>
  );
}

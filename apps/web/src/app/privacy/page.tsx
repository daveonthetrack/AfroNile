import { pageMetadata, site } from '@/lib/site';
export const metadata = pageMetadata(
  'Privacy',
  'Information about AfroNile accounts, checkout and third-party media.',
  '/privacy',
);
export default function PrivacyPage() {
  return (
    <article className="policy-content">
      <p className="eyebrow">Your information</p>
      <h1>Privacy</h1>
      <p>
        Policy status: a complete privacy policy is pending publication. The following describes the
        current website features.
      </p>
      <h2>Accounts and orders</h2>
      <p>
        The site stores account email addresses, password hashes, purchase records, ticket records
        and support contributions. A session cookie keeps you signed in. Cart items are stored in
        your browser so you can return to them.
      </p>
      <h2>Payments and media</h2>
      <p>
        Stripe processes payment details. Playing embedded YouTube videos connects your browser to
        YouTube. External social and streaming services have their own privacy policies.
      </p>
      <h2>Contact</h2>
      <p>
        For privacy questions or requests about your account, email{' '}
        <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
    </article>
  );
}

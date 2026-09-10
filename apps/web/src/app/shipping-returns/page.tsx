import { pageMetadata, site } from '@/lib/site';
export const metadata = pageMetadata(
  'Shipping & Refunds',
  'Contact AfroNile about merchandise shipping, returns and ticket refunds.',
  '/shipping-returns',
);
export default function ShippingPage() {
  return (
    <article className="policy-content">
      <p className="eyebrow">Order support</p>
      <h1>Shipping & refunds</h1>
      <p>
        Policy publication pending: shipping destinations, delivery estimates, return windows and
        ticket refund conditions have not yet been published.
      </p>
      <p>
        Before ordering physical merchandise, contact{' '}
        <a href={`mailto:${site.email}`}>{site.email}</a> to confirm delivery arrangements. For an
        existing order, include your order number and the email used at checkout.
      </p>
      <h2>Digital tickets</h2>
      <p>
        Confirmed tickets are available in your account after payment is verified. If a payment is
        still processing, check your order status before trying to purchase again.
      </p>
    </article>
  );
}

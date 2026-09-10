import { describe, expect, it } from 'vitest';
import { AdminProductSchema, CheckoutCartSchema } from '@/lib/validation';
import { checkoutOrderId } from '@/lib/checkout-id';
import { escapeHtml } from '@/lib/escape-html';
describe('checkout inputs and retry isolation', () => {
  it.each(
    [
      [],
      [{ id: 'sku', quantity: 0 }],
      [{ id: 'sku', quantity: -1 }],
      [{ id: 'sku', quantity: 1.5 }],
      [{ id: 'sku', quantity: 101 }],
      [
        { id: 'sku', quantity: 1 },
        { id: 'sku', quantity: 1 },
      ],
    ].map((items) => ({ items })),
  )('rejects invalid cart $items', ({ items }) => {
    expect(CheckoutCartSchema.safeParse({ items }).success).toBe(false);
  });
  it('discards browser prices and totals', () => {
    expect(
      CheckoutCartSchema.parse({ items: [{ id: 'sku', quantity: 2, priceCents: 1 }], total: 1 }),
    ).toEqual({ items: [{ id: 'sku', quantity: 2 }] });
  });
  it('isolates retry identifiers by user and preserves the same logical attempt', () => {
    expect(checkoutOrderId('user-a', 'attempt-a')).toBe(checkoutOrderId('user-a', 'attempt-a'));
    expect(checkoutOrderId('user-a', 'attempt-a')).not.toBe(checkoutOrderId('user-b', 'attempt-a'));
    expect(checkoutOrderId('user-a', 'attempt-a')).not.toBe(checkoutOrderId('user-a', 'attempt-b'));
    expect(checkoutOrderId('user-a', 'attempt-a')).toMatch(/^[0-9a-f-]{36}$/);
  });
  it('escapes donor comments and catalog strings for receipts', () => {
    expect(escapeHtml('<a href="x">&</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
  });
});

describe('admin catalog input', () => {
  const product = {
    type: 'MERCHANDISE',
    title: 'Tour tee',
    sku: 'TEE-M',
    priceCents: 3500,
    stockQuantity: 2,
  };
  it.each([
    { priceCents: -1 },
    { priceCents: 1.2 },
    { stockQuantity: -1 },
    { stockQuantity: 0.5 },
    { type: 'UNKNOWN' },
    { imageUrl: 'javascript:alert(1)' },
  ])('rejects invalid catalog values %j', (patch) => {
    expect(AdminProductSchema.safeParse({ ...product, ...patch }).success).toBe(false);
  });
  it('accepts explicitly configured prices and zero stock', () => {
    expect(AdminProductSchema.safeParse({ ...product, stockQuantity: 0 }).success).toBe(true);
  });
});

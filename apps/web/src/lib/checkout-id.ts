import { createHash } from 'crypto';

/** Stable, user-scoped UUID for a logical checkout attempt; no schema migration. */
export function checkoutOrderId(userId: string, requestKey: string): string {
  const hash = createHash('sha256')
    .update(`afronile:checkout:${userId}:${requestKey}`)
    .digest('hex');
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-5${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

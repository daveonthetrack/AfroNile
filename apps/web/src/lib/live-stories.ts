import { prisma } from '@repo/database';
import type { Prisma } from '@repo/database';

// A zero-value contribution is a freely shared story, never a payment.
// Keep pending paid contributions private until their webhook confirms payment.
export const publishedStoryWhere = {
  AND: [
    { comment: { not: null } },
    { comment: { not: '' } },
    // Only stories whose gift Stripe has confirmed (set by the webhook).
    { stripeSessionId: { not: null } },
    // Admins can take a story off the screen without deleting the payment record.
    { hiddenAt: null },
  ],
} satisfies Prisma.SupportContributionWhereInput;

export function readLiveStories() {
  return prisma.supportContribution.findMany({
    where: publishedStoryWhere,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: 30,
    select: { id: true, comment: true, createdAt: true, amountCents: true },
  });
}

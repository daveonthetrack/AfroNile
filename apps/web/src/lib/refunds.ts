import { prisma } from '@repo/database';

/** Reconcile Stripe's cumulative refund amount, including duplicate/out-of-order events. */
export async function reconcileRefund(paymentIntentId: string, refundedCents: number) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { stripePaymentIntentId: paymentIntentId },
      include: { orderItems: { include: { product: true } } },
    });
    if (!order || order.status === 'REFUNDED') return null;
    if (order.status === 'PENDING') throw new Error('REFUND_BEFORE_FULFILLMENT');
    if (
      !Number.isSafeInteger(refundedCents) ||
      refundedCents <= 0 ||
      refundedCents > order.totalAmountCents
    )
      throw new Error('INVALID_REFUND_AMOUNT');
    // Claim the order row before reading its already-accounted refunds.
    const locked = await tx.order.updateMany({
      where: { id: order.id, status: { in: ['PAID', 'SHIPPED'] } },
      data: { refundStatus: 'PROCESSING' },
    });
    if (locked.count === 0) return null;
    const previous = await tx.transaction.aggregate({
      where: { orderId: order.id, type: 'REFUND' },
      _sum: { amountCents: true },
    });
    const alreadyRefunded = Math.abs(previous._sum.amountCents ?? 0);
    const delta = refundedCents - alreadyRefunded;
    const full = refundedCents === order.totalAmountCents;
    if (delta <= 0) {
      await tx.order.update({
        where: { id: order.id },
        data: {
          refundStatus:
            alreadyRefunded >= order.totalAmountCents ? 'REFUNDED' : 'PARTIALLY_REFUNDED',
        },
      });
      return null;
    }
    await tx.order.update({
      where: { id: order.id },
      data: {
        refundStatus: full ? 'REFUNDED' : 'PARTIALLY_REFUNDED',
        ...(full ? { status: 'REFUNDED', fulfillmentStatus: 'REFUNDED' } : {}),
      },
    });
    if (full) {
      await tx.payment.updateMany({ where: { orderId: order.id }, data: { status: 'refunded' } });
      for (const item of order.orderItems) {
        // Shipped physical merchandise is not inventory until an actual return is received.
        if (order.status !== 'SHIPPED' || item.product.type !== 'MERCHANDISE')
          await tx.product.update({
            where: { id: item.productId },
            data: { stockQuantity: { increment: item.quantity } },
          });
      }
      await tx.ticket.deleteMany({
        where: { orderItemId: { in: order.orderItems.map((item) => item.id) } },
      });
      await tx.download.deleteMany({ where: { orderId: order.id } });
    }
    await tx.transaction.create({
      data: {
        orderId: order.id,
        type: 'REFUND',
        amountCents: -delta,
        stripeSessionId: order.stripeSessionId,
      },
    });
    const date = new Date();
    date.setUTCHours(0, 0, 0, 0);
    await tx.revenueReport.upsert({
      where: { date },
      update: { refundsCents: { increment: delta }, netRevenueCents: { decrement: delta } },
      create: {
        date,
        grossRevenueCents: 0,
        netRevenueCents: -delta,
        salesCents: 0,
        donationsCents: 0,
        refundsCents: delta,
        orderCount: 0,
      },
    });
    return { orderId: order.id, refundedCents: delta };
  });
}

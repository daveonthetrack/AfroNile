import { beforeEach, describe, expect, it, vi } from 'vitest';
const { tx, db } = vi.hoisted(() => {
  const tx = {
    order: { findUnique: vi.fn(), updateMany: vi.fn(), update: vi.fn() },
    transaction: { aggregate: vi.fn(), create: vi.fn() },
    payment: { updateMany: vi.fn() },
    product: { update: vi.fn() },
    ticket: { deleteMany: vi.fn() },
    download: { deleteMany: vi.fn() },
    revenueReport: { upsert: vi.fn() },
  };
  return { tx, db: { $transaction: vi.fn() } };
});
vi.mock('@repo/database', () => ({ prisma: db }));
import { reconcileRefund } from '@/lib/refunds';
const order = {
  id: 'order',
  status: 'PAID',
  totalAmountCents: 5000,
  stripeSessionId: 'cs_1',
  orderItems: [{ id: 'item', productId: 'product', quantity: 2, product: { type: 'MERCHANDISE' } }],
};
beforeEach(() => {
  vi.resetAllMocks();
  db.$transaction.mockImplementation((callback) => callback(tx));
  tx.order.findUnique.mockResolvedValue(order);
  tx.order.updateMany.mockResolvedValue({ count: 1 });
  tx.transaction.aggregate.mockResolvedValue({ _sum: { amountCents: 0 } });
});
describe('cumulative refunds', () => {
  it('records partial refunds without revoking access or restoring inventory', async () => {
    expect(await reconcileRefund('pi_1', 1000)).toEqual({ orderId: 'order', refundedCents: 1000 });
    expect(tx.ticket.deleteMany).not.toHaveBeenCalled();
    expect(tx.product.update).not.toHaveBeenCalled();
  });
  it('records only the remaining delta for a later full refund', async () => {
    tx.transaction.aggregate.mockResolvedValue({ _sum: { amountCents: -1000 } });
    expect(await reconcileRefund('pi_1', 5000)).toEqual({ orderId: 'order', refundedCents: 4000 });
    expect(tx.product.update).toHaveBeenCalledTimes(1);
    expect(tx.ticket.deleteMany).toHaveBeenCalledTimes(1);
  });
  it.each([1000, 500])('ignores duplicate or older cumulative amount %i', async (amount) => {
    tx.transaction.aggregate.mockResolvedValue({ _sum: { amountCents: -1000 } });
    expect(await reconcileRefund('pi_1', amount)).toBeNull();
    expect(tx.transaction.create).not.toHaveBeenCalled();
    expect(tx.revenueReport.upsert).not.toHaveBeenCalled();
  });
  it('does not restock shipped merchandise before it is returned', async () => {
    tx.order.findUnique.mockResolvedValue({ ...order, status: 'SHIPPED' });
    await reconcileRefund('pi_1', 5000);
    expect(tx.product.update).not.toHaveBeenCalled();
  });
  it('retries a refund arriving before fulfillment', async () => {
    tx.order.findUnique.mockResolvedValue({ ...order, status: 'PENDING' });
    await expect(reconcileRefund('pi_1', 5000)).rejects.toThrow('REFUND_BEFORE_FULFILLMENT');
  });
  it('does not repeat a fully refunded order', async () => {
    tx.order.findUnique.mockResolvedValue({ ...order, status: 'REFUNDED' });
    expect(await reconcileRefund('pi_1', 5000)).toBeNull();
    expect(tx.order.updateMany).not.toHaveBeenCalled();
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';
const { tx, db } = vi.hoisted(() => {
  const tx = {
    order: { updateMany: vi.fn() },
    payment: { create: vi.fn() },
    transaction: { create: vi.fn() },
    event: { findUnique: vi.fn() },
    ticket: { create: vi.fn() },
    download: { create: vi.fn() },
    analyticsEvent: { create: vi.fn() },
    revenueReport: { upsert: vi.fn() },
  };
  return { tx, db: { $transaction: vi.fn() } };
});
vi.mock('@repo/database', () => ({ prisma: db }));
import { fulfillOrder } from '@/lib/fulfillment';
const order = {
  id: 'order',
  userId: 'user',
  totalAmountCents: 4500,
  orderItems: [
    {
      id: 'item',
      productId: 'ticket',
      quantity: 2,
      product: { id: 'ticket', type: 'TICKET_DIGITAL', sku: 'TICKET_event' },
    },
  ],
};
beforeEach(() => {
  vi.resetAllMocks();
  db.$transaction.mockImplementation((callback) => callback(tx));
  tx.order.updateMany.mockResolvedValue({ count: 1 });
  tx.event.findUnique.mockResolvedValue({ title: 'Show', venueName: 'Venue', id: 'event' });
});
describe('payment fulfillment', () => {
  it('creates the purchased quantity of unique tickets and one payment', async () => {
    const result = await fulfillOrder(order, 'cs_1', 'pi_1');
    expect(result?.tickets).toHaveLength(2);
    expect(new Set(result?.tickets.map((ticket) => ticket.qrCodeHash)).size).toBe(2);
    expect(tx.payment.create).toHaveBeenCalledTimes(1);
    expect(tx.revenueReport.upsert).toHaveBeenCalledTimes(1);
    expect(tx.order.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'order', status: 'PENDING' } }),
    );
  });
  it('does not fulfill an order whose payment transition was already claimed', async () => {
    tx.order.updateMany.mockResolvedValue({ count: 0 });
    expect(await fulfillOrder(order, 'cs_1', 'pi_1')).toBeNull();
    expect(tx.payment.create).not.toHaveBeenCalled();
    expect(tx.ticket.create).not.toHaveBeenCalled();
    expect(tx.revenueReport.upsert).not.toHaveBeenCalled();
  });
  it('only produces fulfillment side effects for the winning concurrent claim', async () => {
    tx.order.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
    const results = await Promise.all([
      fulfillOrder(order, 'cs_1', 'pi_1'),
      fulfillOrder(order, 'cs_1', 'pi_1'),
    ]);
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(tx.payment.create).toHaveBeenCalledTimes(1);
    expect(tx.ticket.create).toHaveBeenCalledTimes(2);
  });
  it('rejects missing ticket events instead of returning fake fulfillment', async () => {
    tx.event.findUnique.mockResolvedValue(null);
    await expect(fulfillOrder(order, 'cs_1', 'pi_1')).rejects.toThrow('TICKET_EVENT_NOT_FOUND');
    expect(tx.revenueReport.upsert).not.toHaveBeenCalled();
  });
});

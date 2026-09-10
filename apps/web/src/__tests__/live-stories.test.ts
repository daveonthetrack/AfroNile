import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
const { db, limit } = vi.hoisted(() => ({
  db: {
    supportContribution: { upsert: vi.fn(), findMany: vi.fn() },
    event: { findUnique: vi.fn() },
  },
  limit: vi.fn(),
}));
vi.mock('@repo/database', () => ({ prisma: db }));
vi.mock('@/lib/rate-limit', () => ({ rateLimiter: { limit } }));
vi.mock('@/lib/live-status', () => ({ readLiveStatus: vi.fn().mockResolvedValue(null) }));
import { POST } from '@/app/api/live/stories/route';
import { GET } from '@/app/api/live/comments/route';
import { GET as streamStories } from '@/app/api/live/stream/route';
import { publishedStoryWhere } from '@/lib/live-stories';
const id = 'b67657cb-b8d9-4c71-a4ef-7d2ffbb43572';
const payload = { id, comment: 'This song reminds me of home.', publishToScreen: true };
const row = {
  ...payload,
  amountCents: 0,
  eventId: null,
  createdAt: new Date('2026-09-10T12:00:00Z'),
};
const request = (body: unknown) =>
  new NextRequest('http://localhost/api/live/stories', {
    method: 'POST',
    body: JSON.stringify(body),
  });
beforeEach(() => {
  vi.clearAllMocks();
  limit.mockReturnValue({ success: true });
  db.supportContribution.upsert.mockResolvedValue(row);
});
describe('free story sharing', () => {
  it('pushes a newly saved story to the live stream without waiting for payment', async () => {
    vi.useFakeTimers();
    const abort = new AbortController();
    db.supportContribution.findMany.mockResolvedValueOnce([]).mockResolvedValue([row]);
    const response = await streamStories(
      new NextRequest('http://localhost/api/live/stream', { signal: abort.signal }),
    );
    const reader = response.body!.getReader();
    try {
      const initial = new TextDecoder().decode((await reader.read()).value);
      expect(initial).toContain('"comments":[]');
      await vi.advanceTimersByTimeAsync(5000);
      const update = new TextDecoder().decode((await reader.read()).value);
      expect(update).toContain(payload.comment);
      expect(update).toContain('"amountCents":0');
    } finally {
      abort.abort();
      reader.releaseLock();
      vi.useRealTimers();
    }
  });
  it('saves and publishes without contact information or a payment', async () => {
    const result = await POST(request(payload));
    expect(result.status).toBe(201);
    expect(db.supportContribution.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: { id, comment: payload.comment, eventId: null, amountCents: 0 },
        update: {},
      }),
    );
    const body = await result.json();
    expect(body.success).toBe(true);
    expect(body.clientSecret).toBeUndefined();
    db.supportContribution.findMany.mockResolvedValue([
      { id, comment: row.comment, createdAt: row.createdAt, amountCents: 0 },
    ]);
    const feed = await GET();
    expect((await feed.json()).comments[0].id).toBe(id);
    expect(db.supportContribution.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: publishedStoryWhere,
        select: { id: true, comment: true, createdAt: true, amountCents: true },
      }),
    );
  });
  it('retries the same key without overwriting text', async () => {
    await POST(request(payload));
    await POST(request(payload));
    for (const [args] of db.supportContribution.upsert.mock.calls) {
      expect(args.where).toEqual({ id });
      expect(args.update).toEqual({});
    }
  });
  it.each([
    { comment: '   ' },
    { comment: 'x'.repeat(501) },
    { publishToScreen: false },
    { publishToScreen: undefined },
    { id: 'bad' },
  ])('rejects invalid stories %j', async (patch) => {
    expect((await POST(request({ ...payload, ...patch }))).status).toBe(400);
    expect(db.supportContribution.upsert).not.toHaveBeenCalled();
  });
  it('does not turn a payment into a story', async () => {
    db.supportContribution.upsert.mockResolvedValue({ ...row, amountCents: 1000 });
    expect((await POST(request(payload))).status).toBe(409);
  });
  it('rate-limits repeated submissions', async () => {
    limit.mockReturnValue({ success: false });
    expect((await POST(request(payload))).status).toBe(429);
    expect(db.supportContribution.upsert).not.toHaveBeenCalled();
  });
  it('rejects missing events', async () => {
    db.event.findUnique.mockResolvedValue(null);
    expect((await POST(request({ ...payload, eventId: id }))).status).toBe(404);
    expect(db.supportContribution.upsert).not.toHaveBeenCalled();
  });
  it('reports save failures instead of success', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    db.supportContribution.upsert.mockRejectedValue(new Error('Database offline'));
    const result = await POST(request(payload));
    expect(result.status).toBe(500);
    expect((await result.json()).success).toBeUndefined();
    log.mockRestore();
  });
  it('excludes pending payments from the feed', () => {
    expect(publishedStoryWhere.AND[2]).toEqual({
      OR: [{ amountCents: 0 }, { stripeSessionId: { not: null } }],
    });
  });
});

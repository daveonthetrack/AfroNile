import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
const { db } = vi.hoisted(() => ({
  db: { supportContribution: { findMany: vi.fn() } },
}));
vi.mock('@repo/database', () => ({ prisma: db }));
vi.mock('@/lib/live-status', () => ({ readLiveStatus: vi.fn().mockResolvedValue(null) }));
import { POST } from '@/app/api/live/stories/route';
import { GET } from '@/app/api/live/comments/route';
import { GET as streamStories } from '@/app/api/live/stream/route';
import { publishedStoryWhere } from '@/lib/live-stories';

const paid = {
  id: 'b67657cb-b8d9-4c71-a4ef-7d2ffbb43572',
  comment: 'This song reminds me of home.',
  amountCents: 1000,
  createdAt: new Date('2026-09-10T12:00:00Z'),
};

beforeEach(() => vi.clearAllMocks());

describe('paid stories on the live screen', () => {
  it('refuses free stories on the old endpoint', async () => {
    expect(POST().status).toBe(410);
  });

  it('publishes only stories whose payment Stripe confirmed', () => {
    expect(publishedStoryWhere.AND).toContainEqual({ stripeSessionId: { not: null } });
    expect(JSON.stringify(publishedStoryWhere)).not.toContain('"amountCents":0');
  });

  it('serves the feed with the published filter', async () => {
    db.supportContribution.findMany.mockResolvedValue([paid]);
    const feed = await GET();
    expect((await feed.json()).comments[0].id).toBe(paid.id);
    expect(db.supportContribution.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: publishedStoryWhere }),
    );
  });

  it('pushes a confirmed story to the live stream', async () => {
    vi.useFakeTimers();
    const abort = new AbortController();
    db.supportContribution.findMany.mockResolvedValueOnce([]).mockResolvedValue([paid]);
    const response = await streamStories(
      new NextRequest('http://localhost/api/live/stream', { signal: abort.signal }),
    );
    const reader = response.body!.getReader();
    try {
      const initial = new TextDecoder().decode((await reader.read()).value);
      expect(initial).toContain('"comments":[]');
      await vi.advanceTimersByTimeAsync(5000);
      const update = new TextDecoder().decode((await reader.read()).value);
      expect(update).toContain(paid.comment);
    } finally {
      abort.abort();
      reader.releaseLock();
      vi.useRealTimers();
    }
  });
});

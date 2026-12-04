import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
const { db, isAdmin } = vi.hoisted(() => ({
  db: { supportContribution: { updateMany: vi.fn() } },
  isAdmin: vi.fn(),
}));
vi.mock('@repo/database', () => ({ prisma: db }));
vi.mock('@/lib/auth', () => ({ verifyAdminFromCookies: isAdmin }));
import { PATCH } from '@/app/api/admin/stories/route';
import { publishedStoryWhere } from '@/lib/live-stories';

const id = 'b67657cb-b8d9-4c71-a4ef-7d2ffbb43572';
const patch = (body: unknown) =>
  PATCH(
    new NextRequest('http://localhost/api/admin/stories', {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  vi.clearAllMocks();
  isAdmin.mockResolvedValue(true);
  db.supportContribution.updateMany.mockResolvedValue({ count: 1 });
});

describe('hiding stories from the live screen', () => {
  it('keeps hidden stories off the screen', () => {
    expect(publishedStoryWhere.AND).toContainEqual({ hiddenAt: null });
  });

  it('hides a story by stamping hiddenAt', async () => {
    const res = await patch({ id, hidden: true });
    expect(res.status).toBe(200);
    const [args] = db.supportContribution.updateMany.mock.calls[0];
    expect(args.where).toEqual({ id });
    expect(args.data.hiddenAt).toBeInstanceOf(Date);
  });

  it('shows a story again by clearing hiddenAt', async () => {
    await patch({ id, hidden: false });
    expect(db.supportContribution.updateMany).toHaveBeenCalledWith({
      where: { id },
      data: { hiddenAt: null },
    });
  });

  it('refuses anyone who is not an admin', async () => {
    isAdmin.mockResolvedValue(false);
    expect((await patch({ id, hidden: true })).status).toBe(401);
    expect(db.supportContribution.updateMany).not.toHaveBeenCalled();
  });

  it.each([{ id: 'bad', hidden: true }, { id }, { id, hidden: 'yes' }])(
    'rejects invalid input %j',
    async (body) => {
      expect((await patch(body)).status).toBe(400);
      expect(db.supportContribution.updateMany).not.toHaveBeenCalled();
    },
  );

  it('reports a missing story', async () => {
    db.supportContribution.updateMany.mockResolvedValue({ count: 0 });
    expect((await patch({ id, hidden: true })).status).toBe(404);
  });
});

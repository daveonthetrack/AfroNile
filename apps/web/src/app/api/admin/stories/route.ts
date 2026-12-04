import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@repo/database';
import { verifyAdminFromCookies } from '@/lib/auth';

const VisibilitySchema = z.object({
  id: z.string().uuid(),
  hidden: z.boolean(),
});

// Hide a paid story from the live screen, or show it again. The payment
// record stays; only its visibility on the screen changes.
export async function PATCH(req: NextRequest) {
  try {
    if (!(await verifyAdminFromCookies())) {
      return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
    }
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
    }
    const parsed = VisibilitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'MISSING_OR_INVALID_FIELDS' }, { status: 400 });
    }
    const { id, hidden } = parsed.data;
    const result = await prisma.supportContribution.updateMany({
      where: { id },
      data: { hiddenAt: hidden ? new Date() : null },
    });
    if (result.count === 0) {
      return NextResponse.json({ error: 'STORY_NOT_FOUND' }, { status: 404 });
    }
    return NextResponse.json({ success: true, id, hidden });
  } catch (error: unknown) {
    console.error('Failed to change story visibility:', error);
    return NextResponse.json({ error: 'INTERNAL_SERVER_ERROR' }, { status: 500 });
  }
}

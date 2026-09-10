import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@repo/database';
import { rateLimiter } from '@/lib/rate-limit';

const StorySchema = z.object({
  id: z.string().uuid(),
  comment: z.string().trim().min(1, 'Write a little something before sharing.').max(500),
  eventId: z.string().uuid().optional(),
  publishToScreen: z.literal(true),
});

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get('x-real-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';
  const limit = rateLimiter.limit(ip, 'live-stories', { limit: 5, windowMs: 60000 });
  if (!limit.success)
    return NextResponse.json(
      { message: 'Give the room a moment, then share again.' },
      { status: 429, headers: { 'Retry-After': '60' } },
    );

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: 'Please send a valid story.' }, { status: 400 });
  }
  const parsed = StorySchema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || 'Please check your story.' },
      { status: 400 },
    );
  const { id, comment, eventId } = parsed.data;
  try {
    if (
      eventId &&
      !(await prisma.event.findUnique({ where: { id: eventId }, select: { id: true } }))
    ) {
      return NextResponse.json(
        { message: 'This show link is no longer available. Open the live room to share.' },
        { status: 404 },
      );
    }
    const story = await prisma.supportContribution.upsert({
      where: { id },
      update: {},
      create: { id, comment, eventId: eventId || null, amountCents: 0 },
      select: { id: true, comment: true, eventId: true, amountCents: true, createdAt: true },
    });
    if (
      story.amountCents !== 0 ||
      story.comment !== comment ||
      story.eventId !== (eventId || null)
    ) {
      return NextResponse.json(
        { message: 'Start a new story to share a different message.' },
        { status: 409 },
      );
    }
    return NextResponse.json(
      {
        success: true,
        story: { id: story.id, comment: story.comment, createdAt: story.createdAt },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('Story could not be saved:', error);
    return NextResponse.json(
      { message: 'Your story wasn’t saved. Please try again.' },
      { status: 500 },
    );
  }
}

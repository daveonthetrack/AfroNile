import { NextResponse } from 'next/server';
import { readLiveStories } from '@/lib/live-stories';

export const revalidate = 0;

export async function GET() {
  try {
    const comments = await readLiveStories();

    return NextResponse.json({ success: true, comments }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch comments:', error);
    return NextResponse.json({ error: 'INTERNAL_SERVER_ERROR' }, { status: 500 });
  }
}

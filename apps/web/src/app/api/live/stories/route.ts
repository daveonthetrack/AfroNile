import { NextResponse } from 'next/server';

// Stories reach the screen only when sent with a gift, through /api/live/support.
// This old free path stays as a clear refusal so stale clients get a useful answer.
export function POST() {
  return NextResponse.json(
    { message: 'Stories are sent from the live room. Open /live to share yours.' },
    { status: 410 },
  );
}

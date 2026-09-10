import { NextResponse } from 'next/server';
import { readLiveStatus } from '@/lib/live-status';
export const dynamic = 'force-dynamic';
export async function GET() {
  const status = await readLiveStatus();
  return NextResponse.json(status ?? { status: 'IDLE', currentSong: null }, {
    headers: { 'Cache-Control': 'no-store' },
  });
}

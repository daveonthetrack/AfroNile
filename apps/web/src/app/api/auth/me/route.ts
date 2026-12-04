import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@repo/auth';
import { getJwtSecret } from '@/lib/env';

export const dynamic = 'force-dynamic';

// Session lookup for the client shell, so the root layout can stay static/cacheable.
export async function GET(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  let user = null;

  if (token) {
    try {
      const decoded = verifyToken(token, getJwtSecret());
      if (decoded) {
        user = {
          id: decoded.userId,
          name: decoded.email.split('@')[0],
          email: decoded.email,
          isAdmin: decoded.role === 'ADMIN',
        };
      }
    } catch (e) {
      console.error('Failed to parse session token:', e);
    }
  }

  return NextResponse.json({ user }, { headers: { 'Cache-Control': 'private, no-store' } });
}

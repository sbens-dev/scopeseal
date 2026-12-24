import { NextResponse } from 'next/server';
import {
  SESSION_COOKIE,
  clearedSessionCookieOptions,
  getSessionTokenFromRequest,
  revokeSessionByToken,
} from '@/lib/auth';
import { getDb } from '@/lib/repository';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const db = getDb();
  revokeSessionByToken(db, getSessionTokenFromRequest(request));
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, '', clearedSessionCookieOptions());
  return response;
}

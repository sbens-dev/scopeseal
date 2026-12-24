import { NextResponse } from 'next/server';
import {
  SESSION_COOKIE,
  createSession,
  isDemoLoginEnabled,
  sessionCookieOptions,
} from '@/lib/auth';
import { verifyPassword } from '@/lib/seed';
import { getDb, getMembershipContext, getUserCredentialsByEmail } from '@/lib/repository';

export const dynamic = 'force-dynamic';

export async function POST() {
  if (!isDemoLoginEnabled()) {
    return NextResponse.json({ error: 'Demo login is disabled.' }, { status: 403 });
  }
  const email = process.env.DEMO_EMAIL!;
  const password = process.env.DEMO_PASSWORD!;
  const db = getDb();
  const credentials = getUserCredentialsByEmail(db, email);
  if (!credentials || !verifyPassword(password, credentials.passwordHash)) {
    return NextResponse.json({ error: 'Demo login is disabled.' }, { status: 403 });
  }
  const context = getMembershipContext(db, credentials.id);
  if (!context) {
    return NextResponse.json({ error: 'Demo login is disabled.' }, { status: 403 });
  }
  const session = createSession(db, credentials.id);
  const response = NextResponse.json({
    ok: true,
    user: context.user,
    workspace: context.workspace,
  });
  response.cookies.set(SESSION_COOKIE, session.token, sessionCookieOptions(session.expiresAt));
  return response;
}

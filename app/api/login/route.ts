import { NextResponse } from 'next/server';
import { SESSION_COOKIE, createSession, sessionCookieOptions } from '@/lib/auth';
import { verifyPassword } from '@/lib/seed';
import { getDb, getMembershipContext, getUserCredentialsByEmail } from '@/lib/repository';

export const dynamic = 'force-dynamic';

const LOGIN_ERROR =
  'That email and password combination did not work. Check the demo credentials or try again.';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
  }
  const input = body as { email?: unknown; password?: unknown } | null;
  if (
    !input ||
    typeof input.email !== 'string' ||
    typeof input.password !== 'string' ||
    !input.email.trim() ||
    !input.password
  ) {
    return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
  }

  const db = getDb();
  const credentials = getUserCredentialsByEmail(db, input.email.trim());
  if (!credentials || !verifyPassword(input.password, credentials.passwordHash)) {
    return NextResponse.json({ error: LOGIN_ERROR }, { status: 401 });
  }
  const context = getMembershipContext(db, credentials.id);
  if (!context) {
    return NextResponse.json({ error: LOGIN_ERROR }, { status: 401 });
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

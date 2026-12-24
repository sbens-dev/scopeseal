import { createHash, createHmac, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import type { Db } from './db';
import {
  getDb,
  getMembershipContext,
  type MembershipContext,
} from './repository';

export const SESSION_COOKIE = 'scopeseal_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type SessionRecord = {
  token: string;
  expiresAt: string;
};

export function hashSessionToken(token: string): string {
  const secret = process.env.SESSION_SECRET;
  if (secret) {
    return createHmac('sha256', secret).update(token, 'utf8').digest('hex');
  }
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

export function createSession(db: Db, userId: string, now: Date = new Date()): SessionRecord {
  const token = randomBytes(32).toString('base64url');
  const id = hashSessionToken(token);
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS).toISOString();
  db.prepare(
    'insert into sessions (id, user_id, created_at, expires_at) values (?, ?, ?, ?)',
  ).run(id, userId, now.toISOString(), expiresAt);
  return { token, expiresAt };
}

export function getSessionUserByToken(
  db: Db,
  token: string | undefined | null,
  now: Date = new Date(),
): MembershipContext | null {
  if (!token) return null;
  const id = hashSessionToken(token);
  const row = db
    .prepare('select user_id, expires_at from sessions where id = ?')
    .get(id) as { user_id: string; expires_at: string } | undefined;
  if (!row) return null;
  if (row.expires_at <= now.toISOString()) {
    db.prepare('delete from sessions where id = ?').run(id);
    return null;
  }
  return getMembershipContext(db, row.user_id);
}

export function revokeSessionByToken(db: Db, token: string | undefined | null): void {
  if (!token) return;
  db.prepare('delete from sessions where id = ?').run(hashSessionToken(token));
}

export function getCookieValue(cookieHeader: string | null, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=');
    if (separator === -1) continue;
    const key = part.slice(0, separator).trim();
    if (key !== name) continue;
    const raw = part.slice(separator + 1).trim();
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }
  return undefined;
}

export function getSessionUserFromRequest(
  request: Request,
  db: Db = getDb(),
): MembershipContext | null {
  const token = getCookieValue(request.headers.get('cookie'), SESSION_COOKIE);
  return getSessionUserByToken(db, token);
}

export function getSessionTokenFromRequest(request: Request): string | undefined {
  return getCookieValue(request.headers.get('cookie'), SESSION_COOKIE);
}

export async function getSessionUser(): Promise<MembershipContext | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return getSessionUserByToken(getDb(), token);
}

export function sessionCookieOptions(expiresAt?: string) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    ...(expiresAt ? { expires: new Date(expiresAt) } : {}),
  };
}

export function clearedSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  };
}

export function isDemoLoginEnabled(): boolean {
  return Boolean(process.env.DEMO_EMAIL && process.env.DEMO_PASSWORD);
}

import fs from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { POST as demoLogin } from '@/app/api/demo-login/route';
import { GET as health } from '@/app/api/health/route';
import { POST as login } from '@/app/api/login/route';
import { POST as logout } from '@/app/api/logout/route';
import { GET as listOrders, POST as createOrder } from '@/app/api/change-orders/route';
import { GET as getOrder, PATCH as updateOrder } from '@/app/api/change-orders/[id]/route';
import { POST as sendOrder } from '@/app/api/change-orders/[id]/send/route';
import { POST as voidOrder } from '@/app/api/change-orders/[id]/void/route';
import { GET as publicOrder, POST as decideOrder } from '@/app/api/approve/[token]/route';
import { createSession } from '@/lib/auth';
import { DEMO_EMAIL, DEMO_PASSWORD, DEMO_WORKSPACE_ID, hashPassword } from '@/lib/seed';
import { getChangeOrderDetail, getDb, resetDb } from '@/lib/repository';

const dbPath = `/tmp/scopeseal-phase2-test-${process.pid}.db`;

type OrderJson = {
  id: string;
  number: string;
  title: string;
  clientName: string;
  clientEmail: string | null;
  projectName: string;
  description: string | null;
  status: string;
  totalCents: number;
  publicToken: string | null;
  snapshotSha256: string | null;
  sentAt: string | null;
  decidedAt: string | null;
  decisionName: string | null;
  decisionComment: string | null;
  decisionIpHash: string | null;
  decisionUserAgent: string | null;
  integrityOk: boolean;
  decision: {
    name: string | null;
    comment: string | null;
    decidedAt: string | null;
  } | null;
  items: Array<{
    position: number;
    description: string;
    quantity: number;
    unitPriceCents: number;
    lineTotalCents: number;
  }>;
  document: {
    number: string;
    title: string;
    clientName: string;
    projectName: string;
    description: string;
    currency: string;
    totalCents: number;
    issuedAt: string;
    items: Array<{
      position: number;
      description: string;
      quantity: number;
      unitPriceCents: number;
      lineTotalCents: number;
    }>;
  };
};

type ApiJson = {
  ok?: boolean;
  error?: string;
  errors?: Array<{ path: string; message: string }>;
  changeOrder?: OrderJson;
  changeOrders?: Array<Record<string, unknown>>;
  summary?: {
    outstandingCents: number;
    approvedThisMonthCents: number;
    averageApprovalTimeMs: number | null;
  };
  approvalUrl?: string;
  idempotent?: boolean;
  integrityOk?: boolean;
  unauthorized?: boolean;
};

const validDraft = {
  title: 'Additional return-air drop',
  clientName: 'Dana Whitfield',
  clientEmail: 'dana@example.com',
  projectName: 'Whitfield kitchen remodel',
  description: 'Install before drywall closes.',
  items: [
    {
      description: 'Additional return-air plenum and 8-inch duct run',
      quantity: 1,
      unitPriceCents: 64000,
    },
    {
      description: 'Drywall patch and paint after install',
      quantity: 1,
      unitPriceCents: 18500,
    },
  ],
};

function cleanDatabaseFiles() {
  resetDb();
  for (const suffix of ['', '-wal', '-shm']) {
    fs.rmSync(`${dbPath}${suffix}`, { force: true });
  }
}

async function json<T extends ApiJson = ApiJson>(response: Response): Promise<T> {
  return (await response.json()) as T;
}

function request(
  url: string,
  options: { method?: string; cookie?: string; body?: unknown; headers?: Record<string, string> } = {},
): Request {
  const headers: Record<string, string> = { ...(options.headers ?? {}) };
  if (options.cookie) headers.cookie = options.cookie;
  if (options.body !== undefined) headers['content-type'] = 'application/json';
  return new Request(`http://localhost${url}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
}

async function loginAsDemo(): Promise<string> {
  const response = await login(
    request('/api/login', {
      method: 'POST',
      body: { email: DEMO_EMAIL, password: DEMO_PASSWORD },
    }),
  );
  expect(response.status).toBe(200);
  const setCookie = response.headers.get('set-cookie');
  expect(setCookie).toContain('scopeseal_session=');
  return setCookie!.split(';')[0];
}

async function createDraftOrder(cookie: string, body: unknown = validDraft): Promise<OrderJson> {
  const response = await createOrder(
    request('/api/change-orders', { method: 'POST', cookie, body }),
  );
  expect(response.status).toBe(201);
  const data = await json(response);
  expect(data.changeOrder).toBeDefined();
  return data.changeOrder!;
}

async function sendDraft(cookie: string, id: string): Promise<OrderJson> {
  const response = await sendOrder(
    request(`/api/change-orders/${id}/send`, { method: 'POST', cookie }),
    { params: Promise.resolve({ id }) },
  );
  expect(response.status).toBe(200);
  const data = await json(response);
  return data.changeOrder!;
}

beforeAll(() => {
  process.env.DATABASE_PATH = dbPath;
  process.env.NEXT_PUBLIC_APP_URL = 'https://scopeseal.test';
});

beforeEach(() => {
  cleanDatabaseFiles();
});

afterAll(() => {
  cleanDatabaseFiles();
  delete process.env.DATABASE_PATH;
  delete process.env.NEXT_PUBLIC_APP_URL;
  delete process.env.DEMO_EMAIL;
  delete process.env.DEMO_PASSWORD;
});

describe('health, auth, and demo login', () => {
  it('returns health ok', async () => {
    const response = await health();
    expect(response.status).toBe(200);
    expect(await json(response)).toEqual({ ok: true });
  });

  it('rejects invalid credentials and accepts the seeded demo account', async () => {
    const bad = await login(
      request('/api/login', {
        method: 'POST',
        body: { email: DEMO_EMAIL, password: 'wrong-password' },
      }),
    );
    expect(bad.status).toBe(401);
    expect((await json(bad)).error).toBe(
      'That email and password combination did not work. Check the demo credentials or try again.',
    );

    const cookie = await loginAsDemo();
    const list = await listOrders(request('/api/change-orders', { cookie }));
    expect(list.status).toBe(200);

    const out = await logout(request('/api/logout', { method: 'POST', cookie }));
    expect(out.status).toBe(200);
    expect(out.headers.get('set-cookie')).toContain('Max-Age=0');

    const afterLogout = await listOrders(request('/api/change-orders', { cookie }));
    expect(afterLogout.status).toBe(401);
  });

  it('disables demo-login without env vars and enables it when configured', async () => {
    const disabled = await demoLogin();
    expect(disabled.status).toBe(403);

    process.env.DEMO_EMAIL = DEMO_EMAIL;
    process.env.DEMO_PASSWORD = DEMO_PASSWORD;
    const enabled = await demoLogin();
    expect(enabled.status).toBe(200);
    expect(enabled.headers.get('set-cookie')).toContain('scopeseal_session=');
    delete process.env.DEMO_EMAIL;
    delete process.env.DEMO_PASSWORD;
  });

  it('requires auth for owner endpoints', async () => {
    expect((await listOrders(request('/api/change-orders'))).status).toBe(401);
    expect(
      (
        await createOrder(
          request('/api/change-orders', { method: 'POST', body: validDraft }),
        )
      ).status,
    ).toBe(401);
    expect(
      (
        await getOrder(request('/api/change-orders/abc'), {
          params: Promise.resolve({ id: 'abc' }),
        })
      ).status,
    ).toBe(401);
  });
});

describe('owner change order API', () => {
  it('lists seeded orders without exposing public tokens and computes summary', async () => {
    const cookie = await loginAsDemo();
    const response = await listOrders(request('/api/change-orders', { cookie }));
    expect(response.status).toBe(200);
    const data = await json(response);
    expect(data.changeOrders).toHaveLength(3);
    for (const row of data.changeOrders!) {
      expect(row).not.toHaveProperty('publicToken');
      expect(row).not.toHaveProperty('snapshot');
    }
    const sentRow = data.changeOrders!.find((row) => row.status === 'sent');
    expect(sentRow).toMatchObject({ number: 'CO-7A2E91C4', totalCents: 92000 });
    expect(data.summary?.outstandingCents).toBe(92000);
    expect(data.summary?.averageApprovalTimeMs).toBeTypeOf('number');
  });

  it('validates drafts server-side and creates no record on failure', async () => {
    const cookie = await loginAsDemo();
    const bad = await createOrder(
      request('/api/change-orders', {
        method: 'POST',
        cookie,
        body: { title: '', clientName: '', projectName: '', clientEmail: 'nope', items: [] },
      }),
    );
    expect(bad.status).toBe(400);
    const data = await json(bad);
    const paths = data.errors!.map((error) => error.path);
    expect(paths).toEqual(
      expect.arrayContaining(['title', 'clientName', 'clientEmail', 'projectName', 'items']),
    );

    const list = await listOrders(request('/api/change-orders', { cookie }));
    expect((await json(list)).changeOrders).toHaveLength(3);
  });

  it('creates a draft with two items and exact integer-cent total (AC1)', async () => {
    const cookie = await loginAsDemo();
    const order = await createDraftOrder(cookie);
    expect(order.totalCents).toBe(82500);
    expect(order.status).toBe('draft');
    expect(order.publicToken).toBeNull();
    expect(order.number).toMatch(/^CO-[0-9A-F]{8}$/);
    expect(order.items).toHaveLength(2);
    expect(order.items[0]).toMatchObject({
      position: 1,
      quantity: 1,
      unitPriceCents: 64000,
      lineTotalCents: 64000,
    });
    expect(order.document.totalCents).toBe(82500);
  });

  it('allows a zero-dollar draft but rejects sending a zero total', async () => {
    const cookie = await loginAsDemo();
    const zeroDraft = {
      ...validDraft,
      items: [{ description: 'Warranty adjustment', quantity: 1, unitPriceCents: 0 }],
    };
    const order = await createDraftOrder(cookie, zeroDraft);
    expect(order.totalCents).toBe(0);

    const send = await sendOrder(
      request(`/api/change-orders/${order.id}/send`, { method: 'POST', cookie }),
      { params: Promise.resolve({ id: order.id }) },
    );
    expect(send.status).toBe(400);
    expect((await json(send)).errors?.map((error) => error.path)).toContain('items');

    const detail = await getOrder(request(`/api/change-orders/${order.id}`, { cookie }), {
      params: Promise.resolve({ id: order.id }),
    });
    expect((await json(detail)).changeOrder?.status).toBe('draft');
  });

  it('updates only drafts and returns 409 for non-draft records', async () => {
    const cookie = await loginAsDemo();
    const created = await createDraftOrder(cookie);
    const updated = await updateOrder(
      request(`/api/change-orders/${created.id}`, {
        method: 'PATCH',
        cookie,
        body: {
          ...validDraft,
          title: 'Updated scope',
          items: [{ description: 'Updated item', quantity: 2, unitPriceCents: 12345 }],
        },
      }),
      { params: Promise.resolve({ id: created.id }) },
    );
    expect(updated.status).toBe(200);
    const updatedData = await json(updated);
    expect(updatedData.changeOrder?.title).toBe('Updated scope');
    expect(updatedData.changeOrder?.totalCents).toBe(24690);

    const list = await listOrders(request('/api/change-orders', { cookie }));
    const sent = (await json(list)).changeOrders!.find((row) => row.status === 'sent')!;
    const blocked = await updateOrder(
      request(`/api/change-orders/${sent.id as string}`, {
        method: 'PATCH',
        cookie,
        body: validDraft,
      }),
      { params: Promise.resolve({ id: sent.id as string }) },
    );
    expect(blocked.status).toBe(409);
    expect((await json(blocked)).error).toBe('Only drafts can be edited.');
  });

  it('returns 404 for another workspace order (AC7)', async () => {
    const cookie = await loginAsDemo();
    const list = await listOrders(request('/api/change-orders', { cookie }));
    const sent = (await json(list)).changeOrders!.find((row) => row.status === 'sent')!;
    const db = getDb();
    const now = new Date().toISOString();
    db.prepare('insert into workspaces (id, name, created_at) values (?, ?, ?)').run(
      'other-workspace',
      'Other Co',
      now,
    );
    db.prepare(
      'insert into users (id, email, password_hash, created_at) values (?, ?, ?, ?)',
    ).run('other-user', 'other@example.com', hashPassword('other-pass'), now);
    db.prepare(
      'insert into memberships (user_id, workspace_id, role) values (?, ?, ?)',
    ).run('other-user', 'other-workspace', 'owner');
    const otherCookie = `scopeseal_session=${createSession(db, 'other-user').token}`;

    const response = await getOrder(
      request(`/api/change-orders/${sent.id as string}`, { cookie: otherCookie }),
      { params: Promise.resolve({ id: sent.id as string }) },
    );
    expect(response.status).toBe(404);
    expect(JSON.stringify(await json(response))).not.toContain('CO-7A2E91C4');
  });
});

describe('send and void API', () => {
  it('freezes a snapshot on send and makes repeated send idempotent', async () => {
    const cookie = await loginAsDemo();
    const draft = await createDraftOrder(cookie);
    const firstResponse = await sendOrder(
      request(`/api/change-orders/${draft.id}/send`, { method: 'POST', cookie }),
      { params: Promise.resolve({ id: draft.id }) },
    );
    expect(firstResponse.status).toBe(200);
    const first = await json(firstResponse);
    expect(first.idempotent).toBe(false);
    expect(first.approvalUrl).toBe(
      `https://scopeseal.test/approve/${first.changeOrder!.publicToken}`,
    );
    const sent = first.changeOrder!;
    expect(sent.status).toBe('sent');
    expect(sent.publicToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(sent.snapshotSha256).toMatch(/^[0-9a-f]{64}$/);
    expect(sent.integrityOk).toBe(true);
    expect(sent.document.items).toHaveLength(2);

    const secondResponse = await sendOrder(
      request(`/api/change-orders/${draft.id}/send`, { method: 'POST', cookie }),
      { params: Promise.resolve({ id: draft.id }) },
    );
    expect(secondResponse.status).toBe(200);
    const second = await json(secondResponse);
    expect(second.idempotent).toBe(true);
    expect(second.approvalUrl).toBe(first.approvalUrl);
    expect(second.changeOrder?.publicToken).toBe(sent.publicToken);
    expect(second.changeOrder?.snapshotSha256).toBe(sent.snapshotSha256);
    expect(second.changeOrder?.sentAt).toBe(sent.sentAt);

    const edit = await updateOrder(
      request(`/api/change-orders/${draft.id}`, {
        method: 'PATCH',
        cookie,
        body: validDraft,
      }),
      { params: Promise.resolve({ id: draft.id }) },
    );
    expect(edit.status).toBe(409);
  });

  it('voids a sent order and makes the public link unavailable', async () => {
    const cookie = await loginAsDemo();
    const draft = await createDraftOrder(cookie);
    const sent = await sendDraft(cookie, draft.id);
    const token = sent.publicToken!;

    const voidResponse = await voidOrder(
      request(`/api/change-orders/${draft.id}/void`, { method: 'POST', cookie }),
      { params: Promise.resolve({ id: draft.id }) },
    );
    expect(voidResponse.status).toBe(200);
    expect((await json(voidResponse)).changeOrder?.status).toBe('void');

    const publicGet = await publicOrder(
      request(`/api/approve/${token}`),
      { params: Promise.resolve({ token }) },
    );
    expect(publicGet.status).toBe(410);
    expect((await json(publicGet)).error).toBe('This change order is no longer available.');

    const decision = await decideOrder(
      request(`/api/approve/${token}`, {
        method: 'POST',
        body: { decision: 'approved', name: 'Dana Whitfield', consent: true },
      }),
      { params: Promise.resolve({ token }) },
    );
    expect(decision.status).toBe(409);

    const secondVoid = await voidOrder(
      request(`/api/change-orders/${draft.id}/void`, { method: 'POST', cookie }),
      { params: Promise.resolve({ id: draft.id }) },
    );
    expect(secondVoid.status).toBe(409);
  });

  it('rejects sending a non-draft order and voiding an approved order', async () => {
    const cookie = await loginAsDemo();
    const list = await listOrders(request('/api/change-orders', { cookie }));
    const approved = (await json(list)).changeOrders!.find((row) => row.status === 'approved')!;
    const id = approved.id as string;

    const send = await sendOrder(
      request(`/api/change-orders/${id}/send`, { method: 'POST', cookie }),
      { params: Promise.resolve({ id }) },
    );
    expect(send.status).toBe(409);

    const voidRes = await voidOrder(
      request(`/api/change-orders/${id}/void`, { method: 'POST', cookie }),
      { params: Promise.resolve({ id }) },
    );
    expect(voidRes.status).toBe(409);
  });
});

describe('public approval API', () => {
  async function sentOrder(cookie: string) {
    const draft = await createDraftOrder(cookie);
    const sent = await sendDraft(cookie, draft.id);
    return { id: sent.id, token: sent.publicToken!, snapshotSha256: sent.snapshotSha256! };
  }

  it('returns 404 for unknown tokens and serves a frozen document for valid tokens', async () => {
    const missing = await publicOrder(request('/api/approve/not-a-real-token'), {
      params: Promise.resolve({ token: 'not-a-real-token' }),
    });
    expect(missing.status).toBe(404);

    const cookie = await loginAsDemo();
    const { token } = await sentOrder(cookie);
    const response = await publicOrder(request(`/api/approve/${token}`), {
      params: Promise.resolve({ token }),
    });
    expect(response.status).toBe(200);
    const data = await json(response);
    expect(data.integrityOk).toBe(true);
    expect(data.changeOrder?.status).toBe('sent');
    expect(data.changeOrder?.items).toHaveLength(2);
    expect(data.changeOrder?.totalCents).toBe(82500);
    expect(data.changeOrder?.decision).toBeNull();
  });

  it('rejects approval without consent and writes nothing (AC6)', async () => {
    const cookie = await loginAsDemo();
    const { id, token } = await sentOrder(cookie);
    const before = getChangeOrderDetail(getDb(), DEMO_WORKSPACE_ID, id)!;

    const response = await decideOrder(
      request(`/api/approve/${token}`, {
        method: 'POST',
        body: { decision: 'approved', name: 'Dana Whitfield', consent: false },
      }),
      { params: Promise.resolve({ token }) },
    );
    expect(response.status).toBe(400);
    expect((await json(response)).errors?.map((error) => error.path)).toContain('consent');

    const after = getChangeOrderDetail(getDb(), DEMO_WORKSPACE_ID, id)!;
    expect(after.status).toBe('sent');
    expect(after.events.map((event) => event.type)).toEqual(['created', 'sent']);
    expect(before.events).toHaveLength(after.events.length);
  });

  it('approves once, stores hashed metadata, and returns 409 on repeat without overwrite (AC4, AC5)', async () => {
    const cookie = await loginAsDemo();
    const { id, token, snapshotSha256 } = await sentOrder(cookie);

    const approve = await decideOrder(
      request(`/api/approve/${token}`, {
        method: 'POST',
        headers: {
          'x-forwarded-for': '203.0.113.9',
          'user-agent': 'ScopeSeal-Test-Agent/1.0',
        },
        body: {
          decision: 'approved',
          name: 'Dana Whitfield',
          consent: true,
          comment: 'Proceed with the extra work.',
        },
      }),
      { params: Promise.resolve({ token }) },
    );
    expect(approve.status).toBe(200);
    const approved = await json(approve);
    expect(approved.ok).toBe(true);
    expect(approved.changeOrder?.status).toBe('approved');
    expect(approved.changeOrder?.decision).toMatchObject({
      name: 'Dana Whitfield',
      comment: 'Proceed with the extra work.',
    });
    expect(approved.changeOrder?.decision?.decidedAt).toBeTruthy();

    const stored = getChangeOrderDetail(getDb(), DEMO_WORKSPACE_ID, id)!;
    expect(stored.status).toBe('approved');
    expect(stored.decisionName).toBe('Dana Whitfield');
    expect(stored.decisionComment).toBe('Proceed with the extra work.');
    expect(stored.decisionIpHash).toMatch(/^[0-9a-f]{64}$/);
    expect(stored.decisionIpHash).not.toContain('203.0.113.9');
    expect(stored.decisionUserAgent).toBe('ScopeSeal-Test-Agent/1.0');
    expect(stored.snapshotSha256).toBe(snapshotSha256);
    expect(stored.events.map((event) => event.type)).toEqual(['created', 'sent', 'approved']);
    const originalDecidedAt = stored.decidedAt;
    const originalEventCount = stored.events.length;

    const repeat = await decideOrder(
      request(`/api/approve/${token}`, {
        method: 'POST',
        body: { decision: 'declined', name: 'Someone Else', comment: 'Changed mind' },
      }),
      { params: Promise.resolve({ token }) },
    );
    expect(repeat.status).toBe(409);
    expect((await json(repeat)).error).toBe('This change order has already been decided.');

    const afterRepeat = getChangeOrderDetail(getDb(), DEMO_WORKSPACE_ID, id)!;
    expect(afterRepeat.status).toBe('approved');
    expect(afterRepeat.decisionName).toBe('Dana Whitfield');
    expect(afterRepeat.decidedAt).toBe(originalDecidedAt);
    expect(afterRepeat.events).toHaveLength(originalEventCount);
  });

  it('accepts a decline with name and comment, then locks the terminal state (AC8)', async () => {
    const cookie = await loginAsDemo();
    const { id, token } = await sentOrder(cookie);

    const decline = await decideOrder(
      request(`/api/approve/${token}`, {
        method: 'POST',
        body: {
          decision: 'declined',
          name: 'Dana Whitfield',
          comment: 'Need another quote first.',
        },
      }),
      { params: Promise.resolve({ token }) },
    );
    expect(decline.status).toBe(200);
    expect((await json(decline)).changeOrder?.status).toBe('declined');

    const publicGet = await publicOrder(request(`/api/approve/${token}`), {
      params: Promise.resolve({ token }),
    });
    const data = await json(publicGet);
    expect(data.changeOrder?.status).toBe('declined');
    expect(data.changeOrder?.decision).toMatchObject({
      name: 'Dana Whitfield',
      comment: 'Need another quote first.',
    });

    const retry = await decideOrder(
      request(`/api/approve/${token}`, {
        method: 'POST',
        body: { decision: 'approved', name: 'Dana Whitfield', consent: true },
      }),
      { params: Promise.resolve({ token }) },
    );
    expect(retry.status).toBe(409);
    expect(getChangeOrderDetail(getDb(), DEMO_WORKSPACE_ID, id)!.status).toBe('declined');
  });

  it('returns 422 without mutation when the stored snapshot hash does not match (AC9)', async () => {
    const cookie = await loginAsDemo();
    const { id, token } = await sentOrder(cookie);
    const db = getDb();
    const stored = getChangeOrderDetail(db, DEMO_WORKSPACE_ID, id)!;
    const tampered = JSON.parse(stored.snapshot!) as Record<string, unknown>;
    tampered.totalCents = 1;
    db.prepare('update change_orders set snapshot = ? where id = ?').run(
      JSON.stringify(tampered),
      id,
    );

    const publicGet = await publicOrder(request(`/api/approve/${token}`), {
      params: Promise.resolve({ token }),
    });
    expect(publicGet.status).toBe(200);
    expect((await json(publicGet)).integrityOk).toBe(false);

    const decision = await decideOrder(
      request(`/api/approve/${token}`, {
        method: 'POST',
        body: { decision: 'approved', name: 'Dana Whitfield', consent: true },
      }),
      { params: Promise.resolve({ token }) },
    );
    expect(decision.status).toBe(422);
    expect((await json(decision)).error).toBe(
      'Integrity check failed. Contact the business before relying on this record.',
    );

    const after = getChangeOrderDetail(db, DEMO_WORKSPACE_ID, id)!;
    expect(after.status).toBe('sent');
    expect(after.decisionName).toBeNull();
    expect(after.events.map((event) => event.type)).toEqual(['created', 'sent']);
  });
});

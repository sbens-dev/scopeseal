import { describe, expect, it } from 'vitest';
import {
  DEMO_APPROVED_NUMBER,
  DEMO_DRAFT_NUMBER,
  DEMO_EMAIL,
  DEMO_PASSWORD,
  DEMO_SENT_NUMBER,
  DEMO_WORKSPACE_ID,
  DEMO_WORKSPACE_NAME,
  seedDatabase,
  verifyPassword,
} from './seed';
import { openDatabase } from './db';
import { isValidPublicToken, verifySnapshot } from './domain/change-orders';

type SnapRow = {
  id: string;
  number: string;
  status: string;
  total_cents: number;
  public_token: string | null;
  snapshot: string | null;
  snapshot_sha256: string | null;
  sent_at: string | null;
  decided_at: string | null;
  decision_name: string | null;
};

function seedFresh() {
  const db = openDatabase(':memory:');
  const result = seedDatabase(db);
  return { db, result };
}

describe('deterministic seed', () => {
  it('seeds the demo workspace, owner credentials, and exactly three change orders', () => {
    const { db, result } = seedFresh();

    const workspace = db
      .prepare('select id, name, brand_color from workspaces')
      .get() as { id: string; name: string; brand_color: string };
    expect(workspace).toEqual({
      id: DEMO_WORKSPACE_ID,
      name: DEMO_WORKSPACE_NAME,
      brand_color: '#E4572E',
    });

    const user = db
      .prepare('select id, email, password_hash from users')
      .get() as { id: string; email: string; password_hash: string };
    expect(user.email).toBe(DEMO_EMAIL);
    expect(user.password_hash).not.toContain(DEMO_PASSWORD);
    expect(verifyPassword(DEMO_PASSWORD, user.password_hash)).toBe(true);
    expect(verifyPassword('wrong-password', user.password_hash)).toBe(false);

    const membership = db
      .prepare('select workspace_id, role from memberships where user_id = ?')
      .get(user.id) as { workspace_id: string; role: string };
    expect(membership).toEqual({ workspace_id: DEMO_WORKSPACE_ID, role: 'owner' });

    const orders = db
      .prepare('select id, workspace_id, number, status, total_cents from change_orders order by number')
      .all() as Array<{
      id: string;
      workspace_id: string;
      number: string;
      status: string;
      total_cents: number;
    }>;
    expect(orders).toHaveLength(3);
    expect(orders).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          number: DEMO_SENT_NUMBER,
          status: 'sent',
          total_cents: 92000,
        }),
        expect.objectContaining({
          number: DEMO_APPROVED_NUMBER,
          status: 'approved',
          total_cents: 45000,
        }),
        expect.objectContaining({
          number: DEMO_DRAFT_NUMBER,
          status: 'draft',
          total_cents: 27500,
        }),
      ]),
    );
    expect(result.changeOrderIds).toEqual({
      sent: expect.any(String),
      approved: expect.any(String),
      draft: expect.any(String),
    });
    db.close();
  });

  it('seeds valid frozen snapshots, hashes, tokens, and audit records', () => {
    const { db, result } = seedFresh();
    const rows = db
      .prepare(
        'select id, number, status, total_cents, public_token, snapshot, snapshot_sha256, sent_at, decided_at, decision_name from change_orders order by number',
      )
      .all() as SnapRow[];

    const sent = rows.find((row) => row.number === DEMO_SENT_NUMBER)!;
    expect(sent.status).toBe('sent');
    expect(sent.public_token).toBe(result.sentToken);
    expect(isValidPublicToken(sent.public_token)).toBe(true);
    expect(sent.snapshot).not.toBeNull();
    expect(sent.snapshot_sha256).not.toBeNull();
    expect(sent.sent_at).not.toBeNull();
    expect(verifySnapshot(sent.snapshot, sent.snapshot_sha256!).ok).toBe(true);

    const sentItems = db
      .prepare(
        'select position, description, quantity, unit_price_cents, line_total_cents from change_order_items where change_order_id = ? order by position',
      )
      .all(sent.id) as Array<Record<string, unknown>>;
    expect(sentItems).toEqual([
      {
        position: 1,
        description: 'Additional return-air plenum and 8-inch duct run',
        quantity: 1,
        unit_price_cents: 64000,
        line_total_cents: 64000,
      },
      {
        position: 2,
        description: 'Drywall patch and paint after install',
        quantity: 1,
        unit_price_cents: 18500,
        line_total_cents: 18500,
      },
      {
        position: 3,
        description: 'Permit amendment filing',
        quantity: 1,
        unit_price_cents: 9500,
        line_total_cents: 9500,
      },
    ]);

    const approved = rows.find((row) => row.number === DEMO_APPROVED_NUMBER)!;
    expect(approved.status).toBe('approved');
    expect(approved.decision_name).toBe('Marcus Lee');
    expect(approved.decided_at).not.toBeNull();
    expect(approved.sent_at).not.toBeNull();
    expect(verifySnapshot(approved.snapshot, approved.snapshot_sha256!).ok).toBe(true);
    expect(isValidPublicToken(approved.public_token)).toBe(true);

    const draft = rows.find((row) => row.number === DEMO_DRAFT_NUMBER)!;
    expect(draft.public_token).toBeNull();
    expect(draft.snapshot).toBeNull();
    expect(draft.snapshot_sha256).toBeNull();
    expect(draft.decided_at).toBeNull();

    const eventTypes = db
      .prepare('select change_order_id, type from change_order_events order by change_order_id, created_at, type')
      .all() as Array<{ change_order_id: string; type: string }>;
    const typesFor = (id: string) =>
      eventTypes.filter((event) => event.change_order_id === id).map((event) => event.type);
    expect(typesFor(sent.id)).toEqual(['created', 'sent']);
    expect(typesFor(approved.id)).toEqual(['created', 'sent', 'approved']);
    expect(typesFor(draft.id)).toEqual(['created']);
    db.close();
  });

  it('resets the demo workspace deterministically on repeated runs', () => {
    const first = seedFresh();
    const snapshotQuery = `
      select id, number, status, total_cents, public_token, snapshot_sha256, sent_at, decided_at, decision_name, decision_comment, decision_ip_hash, decision_user_agent
      from change_orders order by number
    `;
    const firstOrders = first.db.prepare(snapshotQuery).all();
    const firstResult = first.result;
    first.db.close();

    const second = seedFresh();
    expect(second.result).toEqual(firstResult);
    expect(second.db.prepare(snapshotQuery).all()).toEqual(firstOrders);
    expect(
      (second.db.prepare('select count(*) as count from change_orders').get() as { count: number })
        .count,
    ).toBe(3);
    expect(
      (
        second.db.prepare('select count(*) as count from change_order_items').get() as {
          count: number;
        }
      ).count,
    ).toBe(5);
    second.db.close();
  });
});

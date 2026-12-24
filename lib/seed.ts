import { createHash, scryptSync, timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  buildSnapshot,
  computeTotals,
  formatChangeOrderNumber,
  hashIpAddress,
  type DraftItemInput,
} from './domain/change-orders';
import { openDatabase, type Db } from './db';

export const DEMO_EMAIL = 'demo@scopeseal.app';
export const DEMO_PASSWORD = 'ScopeSeal-demo-2026';
export const DEMO_WORKSPACE_ID = '0f6f3b0a-1111-4111-8111-111111111111';
export const DEMO_USER_ID = '2d9c4e7a-2222-4222-8222-222222222222';
export const DEMO_WORKSPACE_NAME = 'Northstar HVAC & Plumbing';
export const DEMO_WORKSPACE_BRAND_COLOR = '#E4572E';

export const DEMO_SENT_ID = '7a2e91c4-1111-4111-8111-111111111111';
export const DEMO_APPROVED_ID = '3b8d44f1-2222-4222-8222-222222222222';
export const DEMO_DRAFT_ID = '5c1f8a20-3333-4333-8333-333333333333';
export const DEMO_SENT_NUMBER = formatChangeOrderNumber(DEMO_SENT_ID);
export const DEMO_APPROVED_NUMBER = formatChangeOrderNumber(DEMO_APPROVED_ID);
export const DEMO_DRAFT_NUMBER = formatChangeOrderNumber(DEMO_DRAFT_ID);

export const DEMO_SENT_TOKEN = createHash('sha256')
  .update('scopeseal-demo-sent-approval-token')
  .digest('base64url');
export const DEMO_APPROVED_TOKEN = createHash('sha256')
  .update('scopeseal-demo-approved-approval-token')
  .digest('base64url');

const WORKSPACE_CREATED_AT = '2026-01-05T14:00:00.000Z';
const SENT_CREATED_AT = '2026-01-05T14:05:00.000Z';
const SENT_SENT_AT = '2026-01-05T14:10:00.000Z';
const APPROVED_CREATED_AT = '2026-01-05T15:00:00.000Z';
const APPROVED_SENT_AT = '2026-01-05T15:05:00.000Z';
const APPROVED_DECIDED_AT = '2026-01-06T16:30:00.000Z';
const DRAFT_CREATED_AT = '2026-01-06T09:15:00.000Z';
const DEMO_PASSWORD_SALT = '00112233445566778899aabbccddeeff';

export type SeedResult = {
  workspaceId: string;
  userId: string;
  changeOrderIds: {
    sent: string;
    approved: string;
    draft: string;
  };
  sentToken: string;
  approvedToken: string;
};

export function hashPassword(password: string, saltHex: string = DEMO_PASSWORD_SALT): string {
  const hashHex = scryptSync(password, saltHex, 32).toString('hex');
  return `scrypt$${saltHex}$${hashHex}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const saltHex = parts[1];
  const expected = Buffer.from(parts[2], 'hex');
  const candidate = scryptSync(password, saltHex, 32);
  if (expected.length !== candidate.length) return false;
  return timingSafeEqual(expected, candidate);
}

type SeedOrder = {
  id: string;
  number: string;
  title: string;
  clientName: string;
  clientEmail: string;
  projectName: string;
  description: string;
  status: 'sent' | 'approved' | 'draft';
  items: DraftItemInput[];
  createdAt: string;
  sentAt: string | null;
  decidedAt: string | null;
  decisionName: string | null;
  decisionComment: string | null;
  publicToken: string | null;
  snapshot: string | null;
  snapshotSha256: string | null;
};

function buildSeedOrders(): SeedOrder[] {
  const sentItems: DraftItemInput[] = [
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
    {
      description: 'Permit amendment filing',
      quantity: 1,
      unitPriceCents: 9500,
    },
  ];
  const sentSnapshot = buildSnapshot({
    changeOrderId: DEMO_SENT_ID,
    number: DEMO_SENT_NUMBER,
    title: 'Additional return-air drop',
    clientName: 'Dana Whitfield',
    projectName: 'Whitfield kitchen remodel',
    description: 'Additional return-air drop requested during kitchen remodel.',
    items: sentItems,
    issuedAt: SENT_SENT_AT,
  });

  const approvedItems: DraftItemInput[] = [
    {
      description: 'Replace failed shutoff valve and pressure-test laundry branch',
      quantity: 1,
      unitPriceCents: 45000,
    },
  ];
  const approvedSnapshot = buildSnapshot({
    changeOrderId: DEMO_APPROVED_ID,
    number: DEMO_APPROVED_NUMBER,
    title: 'Replace failed shutoff valve',
    clientName: 'Marcus Lee',
    projectName: 'Lee laundry room reroute',
    description: 'Replace failed shutoff valve and pressure-test the laundry branch.',
    items: approvedItems,
    issuedAt: APPROVED_SENT_AT,
  });

  const draftItems: DraftItemInput[] = [
    {
      description: 'Add dedicated GFCI outlet for dishwasher',
      quantity: 1,
      unitPriceCents: 27500,
    },
  ];

  return [
    {
      id: DEMO_SENT_ID,
      number: DEMO_SENT_NUMBER,
      title: 'Additional return-air drop',
      clientName: 'Dana Whitfield',
      clientEmail: 'dana.whitfield@example.com',
      projectName: 'Whitfield kitchen remodel',
      description: 'Additional return-air drop requested during kitchen remodel.',
      status: 'sent',
      items: sentItems,
      createdAt: SENT_CREATED_AT,
      sentAt: SENT_SENT_AT,
      decidedAt: null,
      decisionName: null,
      decisionComment: null,
      publicToken: DEMO_SENT_TOKEN,
      snapshot: sentSnapshot.canonicalJson,
      snapshotSha256: sentSnapshot.snapshotSha256,
    },
    {
      id: DEMO_APPROVED_ID,
      number: DEMO_APPROVED_NUMBER,
      title: 'Replace failed shutoff valve',
      clientName: 'Marcus Lee',
      clientEmail: 'marcus.lee@example.com',
      projectName: 'Lee laundry room reroute',
      description: 'Replace failed shutoff valve and pressure-test the laundry branch.',
      status: 'approved',
      items: approvedItems,
      createdAt: APPROVED_CREATED_AT,
      sentAt: APPROVED_SENT_AT,
      decidedAt: APPROVED_DECIDED_AT,
      decisionName: 'Marcus Lee',
      decisionComment: 'Approved — please proceed.',
      publicToken: DEMO_APPROVED_TOKEN,
      snapshot: approvedSnapshot.canonicalJson,
      snapshotSha256: approvedSnapshot.snapshotSha256,
    },
    {
      id: DEMO_DRAFT_ID,
      number: DEMO_DRAFT_NUMBER,
      title: 'Add GFCI outlet for dishwasher',
      clientName: 'Priya Shah',
      clientEmail: 'priya.shah@example.com',
      projectName: 'Shah kitchen refresh',
      description: 'Add dedicated GFCI outlet for the new dishwasher.',
      status: 'draft',
      items: draftItems,
      createdAt: DRAFT_CREATED_AT,
      sentAt: null,
      decidedAt: null,
      decisionName: null,
      decisionComment: null,
      publicToken: null,
      snapshot: null,
      snapshotSha256: null,
    },
  ];
}

export function seedDatabase(db: Db): SeedResult {
  const orders = buildSeedOrders();
  const passwordHash = hashPassword(DEMO_PASSWORD);
  const ipSalt = process.env.APP_HASH_SALT ?? 'scopeseal-demo-salt';

  const insertWorkspace = db.prepare(
    'insert into workspaces (id, name, brand_color, created_at) values (?, ?, ?, ?)',
  );
  const insertUser = db.prepare(
    'insert into users (id, email, password_hash, created_at) values (?, ?, ?, ?)',
  );
  const insertMembership = db.prepare(
    'insert into memberships (user_id, workspace_id, role) values (?, ?, ?)',
  );
  const insertOrder = db.prepare(`
    insert into change_orders (
      id, workspace_id, number, title, client_name, client_email, project_name,
      description, status, currency, total_cents, public_token, snapshot,
      snapshot_sha256, sent_at, decided_at, decision_name, decision_comment,
      decision_ip_hash, decision_user_agent, created_by, created_at, updated_at
    ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, 'USD', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertItem = db.prepare(`
    insert into change_order_items (
      id, change_order_id, position, description, quantity,
      unit_price_cents, line_total_cents
    ) values (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertEvent = db.prepare(`
    insert into change_order_events (id, change_order_id, type, actor_name, metadata, created_at)
    values (?, ?, ?, ?, '{}', ?)
  `);

  const seed = db.transaction(() => {
    db.prepare('delete from change_orders where workspace_id = ?').run(DEMO_WORKSPACE_ID);
    db.prepare('delete from memberships where workspace_id = ? or user_id = ?').run(
      DEMO_WORKSPACE_ID,
      DEMO_USER_ID,
    );
    db.prepare('delete from workspaces where id = ?').run(DEMO_WORKSPACE_ID);
    db.prepare('delete from users where id = ? or email = ?').run(DEMO_USER_ID, DEMO_EMAIL);

    insertWorkspace.run(
      DEMO_WORKSPACE_ID,
      DEMO_WORKSPACE_NAME,
      DEMO_WORKSPACE_BRAND_COLOR,
      WORKSPACE_CREATED_AT,
    );
    insertUser.run(DEMO_USER_ID, DEMO_EMAIL, passwordHash, WORKSPACE_CREATED_AT);
    insertMembership.run(DEMO_USER_ID, DEMO_WORKSPACE_ID, 'owner');

    orders.forEach((order, orderIndex) => {
      const { totalCents } = computeTotals(order.items);
      const updatedAt = order.decidedAt ?? order.sentAt ?? order.createdAt;
      insertOrder.run(
        order.id,
        DEMO_WORKSPACE_ID,
        order.number,
        order.title,
        order.clientName,
        order.clientEmail,
        order.projectName,
        order.description,
        order.status,
        totalCents,
        order.publicToken,
        order.snapshot,
        order.snapshotSha256,
        order.sentAt,
        order.decidedAt,
        order.decisionName,
        order.decisionComment,
        order.status === 'approved'
          ? hashIpAddress('203.0.113.10', ipSalt)
          : null,
        order.status === 'approved' ? 'ScopeSeal seed demo/1.0' : null,
        DEMO_USER_ID,
        order.createdAt,
        updatedAt,
      );

      order.items.forEach((item, index) => {
        const id = `a0000000-0000-4000-8000-${String(orderIndex * 10 + index + 1).padStart(12, '0')}`;
        insertItem.run(
          id,
          order.id,
          index + 1,
          item.description,
          item.quantity,
          item.unitPriceCents,
          item.quantity * item.unitPriceCents,
        );
      });

      const eventBase = orderIndex * 3 + 1;
      let eventOffset = 0;
      const addEvent = (type: string, actorName: string | null, createdAt: string) => {
        const id = `e0000000-0000-4000-8000-${String(eventBase + eventOffset).padStart(12, '0')}`;
        eventOffset += 1;
        insertEvent.run(id, order.id, type, actorName, createdAt);
      };
      addEvent('created', null, order.createdAt);
      if (order.sentAt) addEvent('sent', null, order.sentAt);
      if (order.status === 'approved' && order.decidedAt) {
        addEvent('approved', order.decisionName, order.decidedAt);
      }
    });
  });

  seed();

  return {
    workspaceId: DEMO_WORKSPACE_ID,
    userId: DEMO_USER_ID,
    changeOrderIds: {
      sent: DEMO_SENT_ID,
      approved: DEMO_APPROVED_ID,
      draft: DEMO_DRAFT_ID,
    },
    sentToken: DEMO_SENT_TOKEN,
    approvedToken: DEMO_APPROVED_TOKEN,
  };
}

function isDirectRun(): boolean {
  const entry = process.argv[1];
  return Boolean(entry) && pathToFileURL(path.resolve(entry)).href === import.meta.url;
}

if (isDirectRun()) {
  const db = openDatabase();
  try {
    const result = seedDatabase(db);
    console.log(
      `Seeded ${DEMO_WORKSPACE_NAME} (${result.workspaceId}) for ${DEMO_EMAIL} with 3 change orders.`,
    );
  } finally {
    db.close();
  }
}

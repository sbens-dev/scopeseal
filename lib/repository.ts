import { randomUUID } from 'node:crypto';
import { defaultDatabasePath, openDatabase, type Db } from './db';
import { DEMO_WORKSPACE_ID, seedDatabase } from './seed';
import {
  buildSnapshot,
  formatChangeOrderNumber,
  generatePublicToken,
  isValidPublicToken,
  validateDraft,
  verifySnapshot,
  type ChangeOrderStatus,
  type ValidatedDecision,
  type ValidatedDraft,
  type ValidationIssue,
} from './domain/change-orders';

export type ChangeOrder = {
  id: string;
  workspaceId: string;
  number: string;
  title: string;
  clientName: string;
  clientEmail: string | null;
  projectName: string;
  description: string | null;
  status: ChangeOrderStatus;
  currency: 'USD';
  totalCents: number;
  publicToken: string | null;
  snapshot: string | null;
  snapshotSha256: string | null;
  sentAt: string | null;
  decidedAt: string | null;
  decisionName: string | null;
  decisionComment: string | null;
  decisionIpHash: string | null;
  decisionUserAgent: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ChangeOrderItem = {
  id: string;
  changeOrderId: string;
  position: number;
  description: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
};

export type ChangeOrderEvent = {
  id: string;
  changeOrderId: string;
  type: 'created' | 'sent' | 'viewed' | 'approved' | 'declined' | 'voided';
  actorName: string | null;
  metadata: string;
  createdAt: string;
};

export type ChangeOrderWithRelations = ChangeOrder & {
  items: ChangeOrderItem[];
  events: ChangeOrderEvent[];
};

export type SessionWorkspace = {
  id: string;
  name: string;
  brandColor: string;
};

export type MembershipContext = {
  user: { id: string; email: string };
  workspace: SessionWorkspace;
  role: 'owner' | 'admin';
};

export type UserCredentials = {
  id: string;
  email: string;
  passwordHash: string;
};

export type SendResult =
  | { ok: true; changeOrder: ChangeOrderWithRelations; idempotent: boolean }
  | { ok: false; reason: 'not_found' | 'not_sendable' }
  | { ok: false; reason: 'invalid'; errors: ValidationIssue[] };

export type VoidResult =
  | { ok: true; changeOrder: ChangeOrderWithRelations }
  | { ok: false; reason: 'not_found' | 'not_voidable' | 'integrity_failed' };

export type DecisionResult =
  | { ok: true; changeOrder: ChangeOrderWithRelations }
  | {
      ok: false;
      reason:
        | 'not_found'
        | 'integrity_failed'
        | 'already_decided'
        | 'not_available'
        | 'not_sent';
      changeOrder?: ChangeOrderWithRelations;
    };

export type DashboardSummary = {
  outstandingCents: number;
  approvedThisMonthCents: number;
  averageApprovalTimeMs: number | null;
};

type RawChangeOrder = {
  id: string;
  workspace_id: string;
  number: string;
  title: string;
  client_name: string;
  client_email: string | null;
  project_name: string;
  description: string | null;
  status: ChangeOrderStatus;
  currency: 'USD';
  total_cents: number;
  public_token: string | null;
  snapshot: string | null;
  snapshot_sha256: string | null;
  sent_at: string | null;
  decided_at: string | null;
  decision_name: string | null;
  decision_comment: string | null;
  decision_ip_hash: string | null;
  decision_user_agent: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

type RawItem = {
  id: string;
  change_order_id: string;
  position: number;
  description: string;
  quantity: number;
  unit_price_cents: number;
  line_total_cents: number;
};

type RawEvent = {
  id: string;
  change_order_id: string;
  type: ChangeOrderEvent['type'];
  actor_name: string | null;
  metadata: string;
  created_at: string;
};

function mapOrder(row: RawChangeOrder): ChangeOrder {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    number: row.number,
    title: row.title,
    clientName: row.client_name,
    clientEmail: row.client_email,
    projectName: row.project_name,
    description: row.description,
    status: row.status,
    currency: row.currency,
    totalCents: row.total_cents,
    publicToken: row.public_token,
    snapshot: row.snapshot,
    snapshotSha256: row.snapshot_sha256,
    sentAt: row.sent_at,
    decidedAt: row.decided_at,
    decisionName: row.decision_name,
    decisionComment: row.decision_comment,
    decisionIpHash: row.decision_ip_hash,
    decisionUserAgent: row.decision_user_agent,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapItem(row: RawItem): ChangeOrderItem {
  return {
    id: row.id,
    changeOrderId: row.change_order_id,
    position: row.position,
    description: row.description,
    quantity: row.quantity,
    unitPriceCents: row.unit_price_cents,
    lineTotalCents: row.line_total_cents,
  };
}

function mapEvent(row: RawEvent): ChangeOrderEvent {
  return {
    id: row.id,
    changeOrderId: row.change_order_id,
    type: row.type,
    actorName: row.actor_name,
    metadata: row.metadata,
    createdAt: row.created_at,
  };
}

let cachedDb: Db | null = null;
let cachedPath: string | null = null;

export function getDb(): Db {
  const filename = defaultDatabasePath();
  if (!cachedDb || cachedPath !== filename || !cachedDb.open) {
    if (cachedDb) cachedDb.close();
    cachedDb = openDatabase(filename);
    cachedPath = filename;
  }
  const hasWorkspace = cachedDb
    .prepare('select 1 as found from workspaces where id = ?')
    .get(DEMO_WORKSPACE_ID);
  if (!hasWorkspace) {
    seedDatabase(cachedDb);
  }
  return cachedDb;
}

export function resetDb(): void {
  if (cachedDb) {
    cachedDb.close();
    cachedDb = null;
    cachedPath = null;
  }
}

export function getUserCredentialsByEmail(db: Db, email: string): UserCredentials | null {
  const row = db
    .prepare('select id, email, password_hash from users where lower(email) = lower(?)')
    .get(email) as { id: string; email: string; password_hash: string } | undefined;
  if (!row) return null;
  return { id: row.id, email: row.email, passwordHash: row.password_hash };
}

export function getMembershipContext(db: Db, userId: string): MembershipContext | null {
  const row = db
    .prepare(
      `select u.id as user_id, u.email, m.role, w.id as workspace_id, w.name as workspace_name, w.brand_color
       from users u
       join memberships m on m.user_id = u.id
       join workspaces w on w.id = m.workspace_id
       where u.id = ?
       order by w.created_at asc
       limit 1`,
    )
    .get(userId) as
    | {
        user_id: string;
        email: string;
        role: 'owner' | 'admin';
        workspace_id: string;
        workspace_name: string;
        brand_color: string;
      }
    | undefined;
  if (!row) return null;
  return {
    user: { id: row.user_id, email: row.email },
    workspace: {
      id: row.workspace_id,
      name: row.workspace_name,
      brandColor: row.brand_color,
    },
    role: row.role,
  };
}

export function listChangeOrders(db: Db, workspaceId: string): ChangeOrder[] {
  const rows = db
    .prepare(
      'select * from change_orders where workspace_id = ? order by created_at desc, id desc',
    )
    .all(workspaceId) as RawChangeOrder[];
  return rows.map(mapOrder);
}

function getItems(db: Db, changeOrderId: string): ChangeOrderItem[] {
  const rows = db
    .prepare('select * from change_order_items where change_order_id = ? order by position asc')
    .all(changeOrderId) as RawItem[];
  return rows.map(mapItem);
}

function getEvents(db: Db, changeOrderId: string): ChangeOrderEvent[] {
  const rows = db
    .prepare(
      'select * from change_order_events where change_order_id = ? order by created_at asc, rowid asc',
    )
    .all(changeOrderId) as RawEvent[];
  return rows.map(mapEvent);
}

function hydrate(db: Db, row: RawChangeOrder): ChangeOrderWithRelations {
  return {
    ...mapOrder(row),
    items: getItems(db, row.id),
    events: getEvents(db, row.id),
  };
}

export function getChangeOrderDetail(
  db: Db,
  workspaceId: string,
  id: string,
): ChangeOrderWithRelations | null {
  const row = db
    .prepare('select * from change_orders where workspace_id = ? and id = ?')
    .get(workspaceId, id) as RawChangeOrder | undefined;
  return row ? hydrate(db, row) : null;
}

export function getChangeOrderDetailByToken(
  db: Db,
  token: string,
): ChangeOrderWithRelations | null {
  if (!isValidPublicToken(token)) return null;
  const row = db
    .prepare('select * from change_orders where public_token = ?')
    .get(token) as RawChangeOrder | undefined;
  return row ? hydrate(db, row) : null;
}

export function getSampleApprovalToken(db: Db, workspaceId: string): string | null {
  const row = db
    .prepare(
      `select public_token from change_orders
       where workspace_id = ? and status = 'sent' and public_token is not null
       order by created_at desc limit 1`,
    )
    .get(workspaceId) as { public_token: string } | undefined;
  return row?.public_token ?? null;
}

export type UpdateDraftResult =
  | { ok: true; changeOrder: ChangeOrderWithRelations }
  | { ok: false; reason: 'not_found' | 'not_draft' };

function replaceItems(
  db: Db,
  changeOrderId: string,
  items: ReadonlyArray<{ description: string; quantity: number; unitPriceCents: number }>,
): void {
  db.prepare('delete from change_order_items where change_order_id = ?').run(changeOrderId);
  const insert = db.prepare(
    `insert into change_order_items
      (id, change_order_id, position, description, quantity, unit_price_cents, line_total_cents)
     values (?, ?, ?, ?, ?, ?, ?)`,
  );
  items.forEach((item, index) => {
    insert.run(
      randomUUID(),
      changeOrderId,
      index + 1,
      item.description,
      item.quantity,
      item.unitPriceCents,
      item.quantity * item.unitPriceCents,
    );
  });
}

export function createDraft(
  db: Db,
  workspaceId: string,
  userId: string,
  draft: ValidatedDraft,
  now: Date = new Date(),
): ChangeOrderWithRelations {
  const create = db.transaction(() => {
    let id = '';
    let number = '';
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const candidate = randomUUID();
      const candidateNumber = formatChangeOrderNumber(candidate);
      const collision = db
        .prepare('select 1 as found from change_orders where workspace_id = ? and number = ?')
        .get(workspaceId, candidateNumber);
      if (!collision) {
        id = candidate;
        number = candidateNumber;
        break;
      }
    }
    if (!id) throw new Error('Could not allocate a unique change order number');

    const nowIso = now.toISOString();
    db.prepare(
      `insert into change_orders
        (id, workspace_id, number, title, client_name, client_email, project_name, description,
         status, currency, total_cents, created_by, created_at, updated_at)
       values (?, ?, ?, ?, ?, ?, ?, ?, 'draft', 'USD', ?, ?, ?, ?)`,
    ).run(
      id,
      workspaceId,
      number,
      draft.title,
      draft.clientName,
      draft.clientEmail ?? null,
      draft.projectName,
      draft.description ?? null,
      draft.totalCents,
      userId,
      nowIso,
      nowIso,
    );
    replaceItems(db, id, draft.items);
    db.prepare(
      `insert into change_order_events (id, change_order_id, type, metadata, created_at)
       values (?, ?, 'created', '{}', ?)`,
    ).run(randomUUID(), id, nowIso);
    return id;
  });

  const id = create();
  return getChangeOrderDetail(db, workspaceId, id)!;
}

export function updateDraft(
  db: Db,
  workspaceId: string,
  id: string,
  draft: ValidatedDraft,
  now: Date = new Date(),
): UpdateDraftResult {
  const update = db.transaction((): UpdateDraftResult => {
    const existing = getChangeOrderDetail(db, workspaceId, id);
    if (!existing) return { ok: false, reason: 'not_found' };
    if (existing.status !== 'draft') return { ok: false, reason: 'not_draft' };

    db.prepare(
      `update change_orders
       set title = ?, client_name = ?, client_email = ?, project_name = ?, description = ?,
           total_cents = ?, updated_at = ?
       where id = ? and workspace_id = ? and status = 'draft'`,
    ).run(
      draft.title,
      draft.clientName,
      draft.clientEmail ?? null,
      draft.projectName,
      draft.description ?? null,
      draft.totalCents,
      now.toISOString(),
      id,
      workspaceId,
    );
    replaceItems(db, id, draft.items);
    return { ok: true, changeOrder: getChangeOrderDetail(db, workspaceId, id)! };
  });
  return update();
}

export function verifyOrderIntegrity(
  order: Pick<ChangeOrder, 'snapshot' | 'snapshotSha256'>,
): boolean {
  if (!order.snapshot || !order.snapshotSha256) return false;
  return verifySnapshot(order.snapshot, order.snapshotSha256).ok;
}

export function sendChangeOrder(
  db: Db,
  workspaceId: string,
  id: string,
  now: Date = new Date(),
): SendResult {
  const run = db.transaction((): SendResult => {
    const existing = getChangeOrderDetail(db, workspaceId, id);
    if (!existing) return { ok: false, reason: 'not_found' };
    if (existing.status === 'sent') {
      return { ok: true, changeOrder: existing, idempotent: true };
    }
    if (existing.status !== 'draft') return { ok: false, reason: 'not_sendable' };

    const validation = validateDraft(
      {
        title: existing.title,
        clientName: existing.clientName,
        clientEmail: existing.clientEmail,
        projectName: existing.projectName,
        description: existing.description,
        items: existing.items.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
        })),
      },
      { requirePositiveTotal: true },
    );
    if (!validation.ok) {
      return { ok: false, reason: 'invalid', errors: validation.errors };
    }

    const draft = validation.data;
    const nowIso = now.toISOString();
    const publicToken = generatePublicToken();
    const built = buildSnapshot({
      changeOrderId: existing.id,
      number: existing.number,
      title: draft.title,
      clientName: draft.clientName,
      projectName: draft.projectName,
      description: draft.description ?? null,
      items: draft.items,
      issuedAt: nowIso,
    });
    const update = db
      .prepare(
        `update change_orders
         set title = ?, client_name = ?, client_email = ?, project_name = ?, description = ?,
             total_cents = ?, status = 'sent', public_token = ?, snapshot = ?, snapshot_sha256 = ?,
             sent_at = ?, updated_at = ?
         where id = ? and workspace_id = ? and status = 'draft'`,
      )
      .run(
        draft.title,
        draft.clientName,
        draft.clientEmail ?? null,
        draft.projectName,
        draft.description ?? null,
        draft.totalCents,
        publicToken,
        built.canonicalJson,
        built.snapshotSha256,
        nowIso,
        nowIso,
        id,
        workspaceId,
      );
    if (update.changes === 0) return { ok: false, reason: 'not_sendable' };
    replaceItems(db, id, draft.items);
    db.prepare(
      `insert into change_order_events (id, change_order_id, type, metadata, created_at)
       values (?, ?, 'sent', ?, ?)`,
    ).run(
      randomUUID(),
      id,
      JSON.stringify({ snapshotSha256: built.snapshotSha256 }),
      nowIso,
    );
    return { ok: true, changeOrder: getChangeOrderDetail(db, workspaceId, id)!, idempotent: false };
  });
  return run();
}

export function voidChangeOrder(
  db: Db,
  workspaceId: string,
  id: string,
  now: Date = new Date(),
): VoidResult {
  const run = db.transaction((): VoidResult => {
    const existing = getChangeOrderDetail(db, workspaceId, id);
    if (!existing) return { ok: false, reason: 'not_found' };
    if (existing.status !== 'sent') return { ok: false, reason: 'not_voidable' };
    if (!verifyOrderIntegrity(existing)) return { ok: false, reason: 'integrity_failed' };

    const nowIso = now.toISOString();
    const update = db
      .prepare(
        `update change_orders set status = 'void', updated_at = ?
         where id = ? and workspace_id = ? and status = 'sent'`,
      )
      .run(nowIso, id, workspaceId);
    if (update.changes === 0) return { ok: false, reason: 'not_voidable' };
    db.prepare(
      `insert into change_order_events (id, change_order_id, type, metadata, created_at)
       values (?, ?, 'voided', '{}', ?)`,
    ).run(randomUUID(), id, nowIso);
    return { ok: true, changeOrder: getChangeOrderDetail(db, workspaceId, id)! };
  });
  return run();
}

export function submitDecision(
  db: Db,
  token: string,
  decision: ValidatedDecision,
  metadata: { ipHash: string; userAgent: string; now?: Date },
): DecisionResult {
  const run = db.transaction((): DecisionResult => {
    const existing = getChangeOrderDetailByToken(db, token);
    if (!existing) return { ok: false, reason: 'not_found' };
    if (!verifyOrderIntegrity(existing)) {
      return { ok: false, reason: 'integrity_failed', changeOrder: existing };
    }
    if (existing.status === 'approved' || existing.status === 'declined') {
      return { ok: false, reason: 'already_decided', changeOrder: existing };
    }
    if (existing.status === 'void') {
      return { ok: false, reason: 'not_available', changeOrder: existing };
    }
    if (existing.status !== 'sent') {
      return { ok: false, reason: 'not_sent', changeOrder: existing };
    }

    const nowIso = (metadata.now ?? new Date()).toISOString();
    const update = db
      .prepare(
        `update change_orders
         set status = ?, decided_at = ?, decision_name = ?, decision_comment = ?,
             decision_ip_hash = ?, decision_user_agent = ?, updated_at = ?
         where id = ? and status = 'sent'`,
      )
      .run(
        decision.decision,
        nowIso,
        decision.name,
        decision.comment ?? null,
        metadata.ipHash,
        metadata.userAgent,
        nowIso,
        existing.id,
      );
    if (update.changes === 0) {
      return {
        ok: false,
        reason: 'already_decided',
        changeOrder: getChangeOrderDetailByToken(db, token) ?? undefined,
      };
    }
    db.prepare(
      `insert into change_order_events (id, change_order_id, type, actor_name, metadata, created_at)
       values (?, ?, ?, ?, ?, ?)`,
    ).run(
      randomUUID(),
      existing.id,
      decision.decision === 'approved' ? 'approved' : 'declined',
      decision.name,
      JSON.stringify({ snapshotSha256: existing.snapshotSha256 }),
      nowIso,
    );
    return { ok: true, changeOrder: getChangeOrderDetailByToken(db, token)! };
  });
  return run();
}

export function getDashboardSummary(
  db: Db,
  workspaceId: string,
  now: Date = new Date(),
): DashboardSummary {
  const orders = listChangeOrders(db, workspaceId);
  const monthStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
  const nextMonth = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1);
  let outstandingCents = 0;
  let approvedThisMonthCents = 0;
  let totalApprovalMs = 0;
  let approvalCount = 0;

  for (const order of orders) {
    if (order.status === 'sent') outstandingCents += order.totalCents;
    if (order.status === 'approved' && order.decidedAt) {
      const decidedMs = Date.parse(order.decidedAt);
      if (decidedMs >= monthStart && decidedMs < nextMonth) {
        approvedThisMonthCents += order.totalCents;
      }
      if (order.sentAt) {
        totalApprovalMs += Math.max(0, decidedMs - Date.parse(order.sentAt));
        approvalCount += 1;
      }
    }
  }

  return {
    outstandingCents,
    approvedThisMonthCents,
    averageApprovalTimeMs:
      approvalCount > 0 ? Math.round(totalApprovalMs / approvalCount) : null,
  };
}

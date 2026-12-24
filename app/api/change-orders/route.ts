import { NextResponse } from 'next/server';
import { getSessionUserFromRequest } from '@/lib/auth';
import {
  jsonError,
  readJsonBody,
  serializeOwnerDetail,
  serializeSummary,
  validationFailure,
} from '@/lib/api';
import { validateDraft } from '@/lib/domain/change-orders';
import {
  createDraft,
  getDashboardSummary,
  getDb,
  listChangeOrders,
} from '@/lib/repository';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const db = getDb();
  const session = getSessionUserFromRequest(request, db);
  if (!session) return jsonError(401, 'Authentication required.');

  const orders = listChangeOrders(db, session.workspace.id);
  const summary = getDashboardSummary(db, session.workspace.id);
  return NextResponse.json({
    changeOrders: orders.map(serializeSummary),
    summary,
  });
}

export async function POST(request: Request) {
  const db = getDb();
  const session = getSessionUserFromRequest(request, db);
  if (!session) return jsonError(401, 'Authentication required.');

  const body = await readJsonBody(request);
  if (body === null) return jsonError(400, 'Invalid JSON body.');
  const validation = validateDraft(body);
  if (!validation.ok) return validationFailure(validation.errors);

  const created = createDraft(db, session.workspace.id, session.user.id, validation.data);
  return NextResponse.json({ changeOrder: serializeOwnerDetail(created) }, { status: 201 });
}

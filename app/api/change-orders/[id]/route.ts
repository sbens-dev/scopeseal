import { NextResponse } from 'next/server';
import { getSessionUserFromRequest } from '@/lib/auth';
import {
  jsonError,
  readJsonBody,
  serializeOwnerDetail,
  validationFailure,
} from '@/lib/api';
import { validateDraft } from '@/lib/domain/change-orders';
import {
  getChangeOrderDetail,
  getDb,
  updateDraft,
} from '@/lib/repository';

export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: RouteContext) {
  const db = getDb();
  const session = getSessionUserFromRequest(request, db);
  if (!session) return jsonError(401, 'Authentication required.');
  const { id } = await params;

  const detail = getChangeOrderDetail(db, session.workspace.id, id);
  if (!detail) return jsonError(404, 'Change order not found.');
  return NextResponse.json({ changeOrder: serializeOwnerDetail(detail) });
}

async function handleUpdate(request: Request, { params }: RouteContext) {
  const db = getDb();
  const session = getSessionUserFromRequest(request, db);
  if (!session) return jsonError(401, 'Authentication required.');
  const { id } = await params;

  const body = await readJsonBody(request);
  if (body === null) return jsonError(400, 'Invalid JSON body.');
  const validation = validateDraft(body);
  if (!validation.ok) return validationFailure(validation.errors);

  const result = updateDraft(db, session.workspace.id, id, validation.data);
  if (!result.ok) {
    if (result.reason === 'not_found') return jsonError(404, 'Change order not found.');
    const current = getChangeOrderDetail(db, session.workspace.id, id);
    return jsonError(409, 'Only drafts can be edited.', current ? { status: current.status } : {});
  }
  return NextResponse.json({ changeOrder: serializeOwnerDetail(result.changeOrder) });
}

export async function PATCH(request: Request, context: RouteContext) {
  return handleUpdate(request, context);
}

export async function PUT(request: Request, context: RouteContext) {
  return handleUpdate(request, context);
}

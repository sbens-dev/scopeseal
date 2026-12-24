import { NextResponse } from 'next/server';
import { getSessionUserFromRequest } from '@/lib/auth';
import { buildApprovalUrl, jsonError, serializeOwnerDetail, validationFailure } from '@/lib/api';
import {
  getChangeOrderDetail,
  getDb,
  sendChangeOrder,
} from '@/lib/repository';

export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: RouteContext) {
  const db = getDb();
  const session = getSessionUserFromRequest(request, db);
  if (!session) return jsonError(401, 'Authentication required.');
  const { id } = await params;

  const result = sendChangeOrder(db, session.workspace.id, id);
  if (!result.ok) {
    if (result.reason === 'not_found') return jsonError(404, 'Change order not found.');
    if (result.reason === 'invalid') return validationFailure(result.errors);
    const current = getChangeOrderDetail(db, session.workspace.id, id);
    return jsonError(409, 'Only drafts can be sent.', current ? { status: current.status } : {});
  }

  const token = result.changeOrder.publicToken;
  if (!token) return jsonError(409, 'This change order has no approval link.');
  return NextResponse.json({
    changeOrder: serializeOwnerDetail(result.changeOrder),
    approvalUrl: buildApprovalUrl(request, token),
    idempotent: result.idempotent,
  });
}

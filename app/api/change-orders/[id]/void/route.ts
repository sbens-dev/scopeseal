import { NextResponse } from 'next/server';
import { getSessionUserFromRequest } from '@/lib/auth';
import { jsonError, serializeOwnerDetail } from '@/lib/api';
import {
  getChangeOrderDetail,
  getDb,
  voidChangeOrder,
} from '@/lib/repository';

export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: RouteContext) {
  const db = getDb();
  const session = getSessionUserFromRequest(request, db);
  if (!session) return jsonError(401, 'Authentication required.');
  const { id } = await params;

  const result = voidChangeOrder(db, session.workspace.id, id);
  if (!result.ok) {
    if (result.reason === 'not_found') return jsonError(404, 'Change order not found.');
    if (result.reason === 'integrity_failed') {
      return jsonError(
        422,
        'Integrity check failed. Contact the business before relying on this record.',
      );
    }
    const current = getChangeOrderDetail(db, session.workspace.id, id);
    return jsonError(
      409,
      'Only sent change orders can be voided.',
      current ? { status: current.status } : {},
    );
  }

  return NextResponse.json({ changeOrder: serializeOwnerDetail(result.changeOrder) });
}

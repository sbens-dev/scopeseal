import { NextResponse } from 'next/server';
import {
  decisionMetadataFromRequest,
  jsonError,
  readJsonBody,
  serializePublicDocument,
  validationFailure,
} from '@/lib/api';
import { validateDecision } from '@/lib/domain/change-orders';
import {
  getChangeOrderDetailByToken,
  getDb,
  submitDecision,
  verifyOrderIntegrity,
} from '@/lib/repository';

export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ token: string }> };

const UNAVAILABLE_ERROR = 'This change order is no longer available.';
const INTEGRITY_ERROR =
  'Integrity check failed. Contact the business before relying on this record.';

export async function GET(_request: Request, { params }: RouteContext) {
  const { token } = await params;
  const db = getDb();
  const detail = getChangeOrderDetailByToken(db, token);
  if (!detail || detail.status === 'draft') {
    return jsonError(404, UNAVAILABLE_ERROR);
  }
  if (detail.status === 'void') {
    return jsonError(410, UNAVAILABLE_ERROR, { unavailable: true });
  }
  const integrityOk = verifyOrderIntegrity(detail);
  return NextResponse.json({
    changeOrder: serializePublicDocument(detail),
    integrityOk,
  });
}

export async function POST(request: Request, { params }: RouteContext) {
  const { token } = await params;
  const db = getDb();
  const detail = getChangeOrderDetailByToken(db, token);
  if (!detail || detail.status === 'draft') {
    return jsonError(404, UNAVAILABLE_ERROR);
  }
  if (!verifyOrderIntegrity(detail)) {
    return jsonError(422, INTEGRITY_ERROR, { integrityOk: false });
  }
  if (detail.status === 'approved' || detail.status === 'declined') {
    return jsonError(409, 'This change order has already been decided.', {
      status: detail.status,
      decision: {
        name: detail.decisionName,
        comment: detail.decisionComment,
        decidedAt: detail.decidedAt,
      },
    });
  }
  if (detail.status === 'void') {
    return jsonError(409, UNAVAILABLE_ERROR, { status: 'void', unavailable: true });
  }
  if (detail.status !== 'sent') {
    return jsonError(409, 'This change order is not awaiting a decision.', {
      status: detail.status,
    });
  }

  const body = await readJsonBody(request);
  if (body === null) return jsonError(400, 'Invalid JSON body.');
  const validation = validateDecision(body);
  if (!validation.ok) return validationFailure(validation.errors);

  const result = submitDecision(db, token, validation.data, decisionMetadataFromRequest(request));
  if (!result.ok) {
    if (result.reason === 'not_found') return jsonError(404, UNAVAILABLE_ERROR);
    if (result.reason === 'integrity_failed') {
      return jsonError(422, INTEGRITY_ERROR, { integrityOk: false });
    }
    if (result.reason === 'already_decided') {
      return jsonError(409, 'This change order has already been decided.', {
        status: result.changeOrder?.status,
        decision: result.changeOrder
          ? {
              name: result.changeOrder.decisionName,
              comment: result.changeOrder.decisionComment,
              decidedAt: result.changeOrder.decidedAt,
            }
          : null,
      });
    }
    if (result.reason === 'not_available') {
      return jsonError(409, UNAVAILABLE_ERROR, {
        status: result.changeOrder?.status ?? 'void',
        unavailable: true,
      });
    }
    return jsonError(409, 'This change order is not awaiting a decision.', {
      status: result.changeOrder?.status,
    });
  }

  return NextResponse.json({
    ok: true,
    changeOrder: serializePublicDocument(result.changeOrder),
    integrityOk: true,
  });
}

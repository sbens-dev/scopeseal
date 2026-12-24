import { NextResponse } from 'next/server';
import { hashIpAddress, truncateUserAgent } from './domain/change-orders';
import { resolveDocument } from './document';
import {
  verifyOrderIntegrity,
  type ChangeOrder,
  type ChangeOrderWithRelations,
} from './repository';

export function jsonError(
  status: number,
  error: string,
  extra: Record<string, unknown> = {},
): NextResponse {
  return NextResponse.json({ error, ...extra }, { status });
}

export function validationFailure(errors: Array<{ path: string; message: string }>): NextResponse {
  return NextResponse.json({ error: 'Validation failed.', errors }, { status: 400 });
}

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function serializeSummary(changeOrder: ChangeOrder) {
  return {
    id: changeOrder.id,
    number: changeOrder.number,
    title: changeOrder.title,
    clientName: changeOrder.clientName,
    projectName: changeOrder.projectName,
    status: changeOrder.status,
    currency: changeOrder.currency,
    totalCents: changeOrder.totalCents,
    sentAt: changeOrder.sentAt,
    decidedAt: changeOrder.decidedAt,
    decisionName: changeOrder.decisionName,
    createdAt: changeOrder.createdAt,
    updatedAt: changeOrder.updatedAt,
  };
}

export function serializeOwnerDetail(changeOrder: ChangeOrderWithRelations) {
  return {
    id: changeOrder.id,
    number: changeOrder.number,
    title: changeOrder.title,
    clientName: changeOrder.clientName,
    clientEmail: changeOrder.clientEmail,
    projectName: changeOrder.projectName,
    description: changeOrder.description,
    status: changeOrder.status,
    currency: changeOrder.currency,
    totalCents: changeOrder.totalCents,
    publicToken: changeOrder.publicToken,
    snapshotSha256: changeOrder.snapshotSha256,
    sentAt: changeOrder.sentAt,
    decidedAt: changeOrder.decidedAt,
    decisionName: changeOrder.decisionName,
    decisionComment: changeOrder.decisionComment,
    decisionIpHash: changeOrder.decisionIpHash,
    decisionUserAgent: changeOrder.decisionUserAgent,
    createdBy: changeOrder.createdBy,
    createdAt: changeOrder.createdAt,
    updatedAt: changeOrder.updatedAt,
    integrityOk: verifyOrderIntegrity(changeOrder),
    document: resolveDocument(changeOrder, changeOrder.items),
    items: changeOrder.items.map((item) => ({
      position: item.position,
      description: item.description,
      quantity: item.quantity,
      unitPriceCents: item.unitPriceCents,
      lineTotalCents: item.lineTotalCents,
    })),
  };
}

export function serializePublicDocument(changeOrder: ChangeOrderWithRelations) {
  const document = resolveDocument(changeOrder, changeOrder.items);
  return {
    ...document,
    status: changeOrder.status,
    sentAt: changeOrder.sentAt,
    decidedAt: changeOrder.decidedAt,
    snapshotSha256: changeOrder.snapshotSha256,
    integrityOk: verifyOrderIntegrity(changeOrder),
    decision: changeOrder.decidedAt
      ? {
          name: changeOrder.decisionName,
          comment: changeOrder.decisionComment,
          decidedAt: changeOrder.decidedAt,
        }
      : null,
  };
}

export function getRequestOrigin(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  return new URL(request.url).origin;
}

export function buildApprovalUrl(request: Request, token: string): string {
  return `${getRequestOrigin(request)}/approve/${token}`;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

export function getAppHashSalt(): string {
  return process.env.APP_HASH_SALT ?? 'scopeseal-demo-salt';
}

export function decisionMetadataFromRequest(request: Request) {
  return {
    ipHash: hashIpAddress(getClientIp(request), getAppHashSalt()),
    userAgent: truncateUserAgent(request.headers.get('user-agent')),
  };
}

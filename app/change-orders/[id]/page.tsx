import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import {
  getChangeOrderDetail,
  getDb,
  verifyOrderIntegrity,
} from '@/lib/repository';
import { resolveDocument } from '@/lib/document';
import { StatusBadge } from '@/components/status-badge';
import { ChangeOrderDocument } from '@/components/change-order-document';
import { AuditReceipt } from '@/components/audit-receipt';
import { OwnerDetailActions } from '@/components/owner-detail-actions';
import { PrintButton } from '@/components/print-button';

export const dynamic = 'force-dynamic';

type PageProps = { params: Promise<{ id: string }> };

export default async function ChangeOrderDetailPage({ params }: PageProps) {
  const { id } = await params;
  const session = await getSessionUser();
  if (!session) redirect('/login');

  const detail = getChangeOrderDetail(getDb(), session.workspace.id, id);
  if (!detail) notFound();

  const integrityOk = verifyOrderIntegrity(detail);
  const document = resolveDocument(detail, detail.items);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, '') ?? '';
  const approvalUrl = detail.publicToken
    ? `${baseUrl}/approve/${detail.publicToken}`
    : null;
  const decided = detail.status === 'approved' || detail.status === 'declined';

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 pb-12 sm:px-6 sm:py-10">
      <header className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link href="/dashboard" className="link inline-flex min-h-11 items-center text-sm">
          ← Dashboard
        </Link>
        <div className="flex items-center gap-3">
          <PrintButton />
        </div>
      </header>

      <div className="no-print mb-5 flex flex-wrap items-center gap-3">
        <StatusBadge status={detail.status} />
        <p className="font-mono text-sm font-semibold">{detail.number}</p>
      </div>

      {detail.status !== 'draft' && !integrityOk ? (
        <div
          role="alert"
          className="no-print mb-5 rounded-xl border border-[#f3b4b4] bg-[#fff5f4] px-4 py-3 text-sm leading-relaxed text-[#991b1b]"
        >
          Integrity check failed. Contact the business before relying on this
          record.
        </div>
      ) : null}

      {detail.status === 'void' ? (
        <div className="no-print mb-5 rounded-xl border border-line bg-surface px-4 py-3 text-sm leading-relaxed text-muted">
          This change order is void and its approval link is no longer active. It is
          no longer available for approval. Contact the business for a new link.
        </div>
      ) : null}

      {decided ? (
        <div className="no-print mb-5">
          <AuditReceipt
            decision={detail.status}
            decisionName={detail.decisionName}
            decisionComment={detail.decisionComment}
            decidedAt={detail.decidedAt}
            snapshotSha256={detail.snapshotSha256}
            integrityOk={integrityOk}
            decisionIpHash={detail.decisionIpHash}
            decisionUserAgent={detail.decisionUserAgent}
          />
        </div>
      ) : null}

      {detail.status === 'draft' ||
      (detail.status === 'sent' && integrityOk) ? (
        <div className="no-print mb-5">
          <OwnerDetailActions
            id={detail.id}
            status={detail.status}
            approvalUrl={approvalUrl}
          />
        </div>
      ) : null}

      <ChangeOrderDocument document={document} />
    </main>
  );
}

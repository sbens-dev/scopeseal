import type { Metadata } from 'next';
import Link from 'next/link';
import { formatDateTimeUtc, shortHash } from '@/lib/format';
import { getChangeOrderDetailByToken, getDb, verifyOrderIntegrity } from '@/lib/repository';
import { resolveDocument } from '@/lib/document';
import { ChangeOrderDocument } from '@/components/change-order-document';
import { ApprovalDecision } from '@/components/approval-decision';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Change order approval',
  description: 'Review and approve a private ScopeSeal change order.',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

type PageProps = { params: Promise<{ token: string }> };

const UNAVAILABLE_COPY =
  'This change order is no longer available. Contact the business for a new link.';
const INTEGRITY_FAIL_COPY =
  'Integrity check failed. Contact the business before relying on this record.';

function UnavailablePage() {
  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6"
    >
      <Link
        href="/"
        className="inline-flex min-h-11 items-center gap-2.5 font-serif text-2xl leading-none tracking-tight"
      >
        <span
          aria-hidden="true"
          className="inline-flex h-7 w-7 items-center justify-center border border-ink bg-accent font-mono text-[11px] font-bold text-paper"
        >
          S
        </span>
        ScopeSeal
      </Link>
      <section className="card card-paper mt-6 p-6 text-center sm:p-8">
        <span className="seal-stamp text-[#5c6460]">Unavailable</span>
        <h1 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl">
          Approval link unavailable
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
          {UNAVAILABLE_COPY}
        </p>
      </section>
    </main>
  );
}

export default async function ApprovePage({ params }: PageProps) {
  const { token } = await params;
  const detail = getChangeOrderDetailByToken(getDb(), token);

  if (!detail || detail.status === 'draft' || detail.status === 'void') {
    return <UnavailablePage />;
  }

  const integrityOk = verifyOrderIntegrity(detail);
  const document = resolveDocument(detail, detail.items);
  const sentAndIntegrityOk = detail.status === 'sent' && integrityOk;

  return (
    <div className="blueprint-grid min-h-screen">
      <main
        id="main-content"
        className="mx-auto w-full max-w-2xl px-4 py-6 pb-32 sm:px-6 sm:py-10 sm:pb-12"
      >
        <div className="no-print flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2.5 font-serif text-2xl leading-none tracking-tight"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-7 w-7 items-center justify-center border border-ink bg-accent font-mono text-[11px] font-bold text-paper"
            >
              S
            </span>
            ScopeSeal
          </Link>
          <span className="meta-strip">
            <span>Private approval</span>
          </span>
        </div>

        {!integrityOk ? (
          <div
            role="alert"
            className="mt-5 border border-[#dfb6b1] bg-[#fbf0ee] px-4 py-3 text-sm leading-relaxed text-[#94312b]"
          >
            {INTEGRITY_FAIL_COPY}
          </div>
        ) : null}

        {detail.status === 'approved' && integrityOk ? (
          <section
            className="card card-paper relative mt-5 overflow-hidden border-[#a9cdb8] p-5 sm:p-7"
            aria-labelledby="approval-receipt-heading"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#a9cdb8] pb-4">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1b5b3d]">
                  Approval receipt
                </p>
                <h1
                  id="approval-receipt-heading"
                  className="mt-1.5 font-serif text-4xl leading-none tracking-tight text-[#14402b]"
                >
                  Approved
                </h1>
              </div>
              <span className="seal-stamp text-[#1b5b3d]">Sealed</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#1b5b3d]">
              Approved. A timestamped record has been saved for both sides.
            </p>
            <dl className="mt-4 grid gap-4 border-t border-[#a9cdb8] pt-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#3d6652]">
                  Approved by
                </dt>
                <dd className="mt-1 font-medium break-words">
                  {detail.decisionName || '—'}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#3d6652]">
                  Timestamp (UTC)
                </dt>
                <dd className="mt-1 font-medium">
                  {formatDateTimeUtc(detail.decidedAt)}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#3d6652]">
                  Integrity
                </dt>
                <dd className="mt-1 font-medium">Integrity verified</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#3d6652]">
                  Snapshot hash
                </dt>
                <dd className="mt-1 font-mono text-xs break-all">
                  <span title={detail.snapshotSha256 ?? undefined}>
                    {shortHash(detail.snapshotSha256)}
                  </span>
                </dd>
              </div>
            </dl>
          </section>
        ) : null}

        {detail.status === 'declined' && integrityOk ? (
          <section
            className="card card-paper relative mt-5 overflow-hidden border-[#dfb6b1] p-5 sm:p-7"
            aria-labelledby="decline-receipt-heading"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#dfb6b1] pb-4">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#94312b]">
                  Decision receipt
                </p>
                <h1
                  id="decline-receipt-heading"
                  className="mt-1.5 font-serif text-4xl leading-none tracking-tight text-[#7d2722]"
                >
                  Declined
                </h1>
              </div>
              <span className="seal-stamp text-[#94312b]">Recorded</span>
            </div>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8a4a45]">
                  Declined by
                </dt>
                <dd className="mt-1 font-medium break-words">
                  {detail.decisionName || '—'}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8a4a45]">
                  Timestamp (UTC)
                </dt>
                <dd className="mt-1 font-medium">
                  {formatDateTimeUtc(detail.decidedAt)}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8a4a45]">
                  Comment
                </dt>
                <dd className="mt-1 whitespace-pre-wrap break-words">
                  {detail.decisionComment || 'No comment provided.'}
                </dd>
              </div>
            </dl>
          </section>
        ) : null}

        {sentAndIntegrityOk ? (
          <section
            className="card mt-5 p-5 sm:p-7"
            aria-labelledby="review-heading"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="eyebrow">Review</p>
                <h1
                  id="review-heading"
                  className="mt-1.5 font-serif text-4xl leading-none tracking-tight"
                >
                  Review and approve
                </h1>
              </div>
              <span className="seal-stamp text-[#8a5a12]">Awaiting</span>
            </div>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
              Check the scope and amount below. Type your full name and check the
              consent box to approve, or decline to let the business know.
            </p>
          </section>
        ) : null}

        <div className="mt-5">
          <ChangeOrderDocument document={document} />
        </div>

        {sentAndIntegrityOk ? (
          <div className="mt-5">
            <ApprovalDecision token={token} />
          </div>
        ) : null}

        {sentAndIntegrityOk ? (
          <div className="no-print safe-bottom fixed inset-x-0 bottom-0 z-20 border-t border-line-strong bg-surface/95 px-4 pt-3 backdrop-blur sm:hidden">
            <a href="#decision-panel" className="btn btn-primary w-full">
              Review &amp; approve
            </a>
          </div>
        ) : null}
      </main>
    </div>
  );
}

import { formatDateTimeUtc, shortHash, statusLabel } from '@/lib/format';

type AuditReceiptProps = {
  decision: string;
  decisionName: string | null;
  decisionComment: string | null;
  decidedAt: string | null;
  snapshotSha256: string | null;
  integrityOk: boolean;
  decisionIpHash: string | null;
  decisionUserAgent: string | null;
};

export function AuditReceipt({
  decision,
  decisionName,
  decisionComment,
  decidedAt,
  snapshotSha256,
  integrityOk,
  decisionIpHash,
  decisionUserAgent,
}: AuditReceiptProps) {
  const isApproved = decision === 'approved';
  return (
    <section
      className={`card p-5 sm:p-6 ${isApproved ? 'border-[#a7ddb8]' : 'border-[#f3b4b4]'}`}
      aria-labelledby="audit-receipt-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            Audit record
          </p>
          <h2
            id="audit-receipt-heading"
            className="mt-1 font-serif text-2xl leading-tight"
          >
            Approval record
          </h2>
        </div>
        <span
          className={`badge ${isApproved ? 'badge-approved' : 'badge-declined'}`}
        >
          {statusLabel(decision)}
        </span>
      </div>

      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            Decision
          </dt>
          <dd className="mt-1 text-sm font-medium">{statusLabel(decision)}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            Name
          </dt>
          <dd className="mt-1 text-sm font-medium break-words">
            {decisionName || '—'}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            Timestamp (UTC)
          </dt>
          <dd className="mt-1 text-sm font-medium">
            {formatDateTimeUtc(decidedAt)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            Snapshot hash
          </dt>
          <dd className="mt-1">
            <code
              className="font-mono text-sm break-all"
              title={snapshotSha256 ?? 'No snapshot hash recorded'}
            >
              {shortHash(snapshotSha256)}
            </code>
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            Comment
          </dt>
          <dd className="mt-1 text-sm whitespace-pre-wrap break-words">
            {decisionComment || 'No comment provided.'}
          </dd>
        </div>
      </dl>

      <div
        className={`mt-5 rounded-xl border p-4 text-sm leading-relaxed ${
          integrityOk
            ? 'border-[#a7ddb8] bg-[#f1fbf4] text-[#14532d]'
            : 'border-[#f3b4b4] bg-[#fff5f4] text-[#991b1b]'
        }`}
        role="status"
      >
        {integrityOk
          ? 'Integrity verified — the approved document matches the frozen snapshot.'
          : 'Integrity check failed. Contact the business before relying on this record.'}
      </div>

      <dl className="mt-5 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            IP hash prefix
          </dt>
          <dd className="mt-1 font-mono text-xs break-all">
            {decisionIpHash ? decisionIpHash.slice(0, 12) : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            User agent summary
          </dt>
          <dd className="mt-1 text-xs leading-relaxed break-words text-muted">
            {decisionUserAgent || 'Not recorded'}
          </dd>
        </div>
      </dl>
    </section>
  );
}

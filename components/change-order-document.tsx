import type { DocumentData } from '@/lib/document';
import { formatCents, formatDateTimeUtc } from '@/lib/format';

export const COMPANY_NAME = 'Northstar HVAC & Plumbing';

type ChangeOrderDocumentProps = {
  document: DocumentData;
  className?: string;
};

export function ChangeOrderDocument({
  document,
  className = '',
}: ChangeOrderDocumentProps) {
  return (
    <article className={`card card-paper print-area p-5 sm:p-8 ${className}`}>
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line-strong pb-5">
        <div>
          <p className="font-serif text-2xl leading-none tracking-tight sm:text-3xl">
            {COMPANY_NAME}
          </p>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Change order approval
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="font-mono text-xs text-muted">Issued</p>
          <p className="text-sm font-medium">{formatDateTimeUtc(document.issuedAt)}</p>
        </div>
      </header>

      <div className="mt-6">
        <h1 className="font-serif text-3xl leading-tight tracking-tight sm:text-4xl">
          Change order {document.number}
        </h1>
        <p className="mt-2 text-lg font-semibold leading-snug">{document.title}</p>
      </div>

      <dl className="mt-6 grid gap-4 border-y border-line-strong py-5 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Client
          </dt>
          <dd className="mt-1 font-medium break-words">{document.clientName}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Project
          </dt>
          <dd className="mt-1 font-medium break-words">{document.projectName}</dd>
        </div>
      </dl>

      {document.description ? (
        <section className="mt-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Scope notes
          </h2>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed break-words">
            {document.description}
          </p>
        </section>
      ) : null}

      <section className="mt-6">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
          Line items
        </h2>
        <div className="mt-2 overflow-hidden">
          <table className="doc-table">
            <colgroup>
              <col className="w-[50%]" />
              <col className="w-[10%]" />
              <col className="w-[20%]" />
              <col className="w-[20%]" />
            </colgroup>
            <thead>
              <tr>
                <th scope="col">Description</th>
                <th scope="col" className="num">
                  Qty
                </th>
                <th scope="col" className="num">
                  Unit
                </th>
                <th scope="col" className="num">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {document.items.map((item) => (
                <tr key={`${item.position}-${item.description}`}>
                  <td>{item.description}</td>
                  <td className="num">{item.quantity}</td>
                  <td className="num">
                    {formatCents(item.unitPriceCents)}
                  </td>
                  <td className="num font-medium">
                    {formatCents(item.lineTotalCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex items-center justify-between gap-4 border-y border-line-strong bg-paper/80 px-4 py-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.1em]">
            Total
          </span>
          <span className="font-mono text-2xl font-semibold tabular-nums">
            {formatCents(document.totalCents)}
          </span>
        </div>
      </section>

      <footer className="mt-6 border-t border-line-strong pt-4 text-xs leading-relaxed text-muted">
        This document records the scope and price shown above. Approval does not
        include payment processing, financing, or interest charges.
      </footer>
    </article>
  );
}

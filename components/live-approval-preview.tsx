'use client';

import { useState } from 'react';

type Decision = 'pending' | 'approved' | 'declined';

const LINE_ITEMS = [
  { label: 'Rooftop condenser replacement', qty: 1, total: '$1,840.00' },
  { label: 'Line-set flush & nitrogen purge', qty: 1, total: '$260.00' },
];

export function LiveApprovalPreview() {
  const [decision, setDecision] = useState<Decision>('pending');
  const [name, setName] = useState('');

  const decided = decision !== 'pending';

  return (
    <aside
      aria-label="Interactive approval preview"
      className="relative mx-auto w-full max-w-md"
    >
      <div
        aria-hidden="true"
        className="absolute -top-4 -left-4 hidden h-24 w-24 border-t border-l border-line-strong sm:block"
      />
      <div
        aria-hidden="true"
        className="absolute -right-4 -bottom-4 hidden h-24 w-24 border-r border-b border-line-strong sm:block"
      />

      <div className="card card-paper relative p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-line-strong pb-4">
          <div className="min-w-0">
            <p className="eyebrow">Northstar HVAC &amp; Plumbing</p>
            <p className="mt-1.5 font-serif text-2xl leading-tight tracking-tight">
              Change order CO-0142
            </p>
            <p className="mt-1 text-sm text-muted">
              Rooftop unit replacement · 412 Alder St.
            </p>
          </div>
          <span className="badge badge-sent shrink-0">Live preview</span>
        </div>

        <table className="doc-table mt-4">
          <thead>
            <tr>
              <th scope="col">Description</th>
              <th scope="col" className="num">
                Qty
              </th>
              <th scope="col" className="num">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {LINE_ITEMS.map((item) => (
              <tr key={item.label}>
                <td>{item.label}</td>
                <td className="num">{item.qty}</td>
                <td className="num">{item.total}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 flex items-baseline justify-between gap-4 border-y border-line-strong bg-paper/70 px-3 py-3">
          <span className="text-sm font-semibold">Total due on approval</span>
          <span className="font-mono text-xl font-semibold tabular-nums">
            $2,100.00
          </span>
        </div>

        <div className="mt-5 space-y-3">
          <div>
            <label htmlFor="preview-name" className="label">
              Full name
            </label>
            <input
              id="preview-name"
              name="preview-name"
              type="text"
              autoComplete="off"
              placeholder="e.g. Dana Whitfield…"
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={decided}
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              className="btn btn-approve w-full sm:flex-1"
              onClick={() => setDecision('approved')}
              disabled={decided}
            >
              Approve
            </button>
            <button
              type="button"
              className="btn btn-secondary w-full sm:flex-1"
              onClick={() => setDecision('declined')}
              disabled={decided}
            >
              Decline
            </button>
          </div>

          <div className="min-h-[64px]" aria-live="polite">
            {decision === 'approved' ? (
              <div className="preview-stamp-enter flex items-center justify-between gap-3 border border-[#a9cdb8] bg-[#eef7f0] px-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1b5b3d]">
                    Approved by {name.trim() || 'Dana Whitfield'}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#3d6652]">
                    SHA-256 verified · receipt sealed
                  </p>
                </div>
                <span className="seal-stamp shrink-0 text-[#1b5b3d]">
                  Approved
                </span>
              </div>
            ) : null}
            {decision === 'declined' ? (
              <div className="preview-stamp-enter flex items-center justify-between gap-3 border border-[#dfb6b1] bg-[#fbf0ee] px-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#94312b]">
                    Declined by {name.trim() || 'Dana Whitfield'}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#8a4a45]">
                    Business notified · record kept
                  </p>
                </div>
                <span className="seal-stamp shrink-0 text-[#94312b]">
                  Declined
                </span>
              </div>
            ) : null}
            {decision === 'pending' ? (
              <p className="font-mono text-[11px] leading-relaxed tracking-wide text-muted">
                Try it — this preview does not touch live records.
              </p>
            ) : null}
            {decided ? (
              <button
                type="button"
                className="mt-2 inline-flex min-h-[44px] items-center text-sm font-semibold text-accent underline underline-offset-4 hover:text-ink"
                onClick={() => {
                  setDecision('pending');
                  setName('');
                }}
              >
                Reset preview
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </aside>
  );
}

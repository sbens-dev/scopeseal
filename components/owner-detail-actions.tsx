'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type OwnerDetailActionsProps = {
  id: string;
  status: 'draft' | 'sent' | 'approved' | 'declined' | 'void';
  approvalUrl: string | null;
};

export function OwnerDetailActions({
  id,
  status,
  approvalUrl: initialApprovalUrl,
}: OwnerDetailActionsProps) {
  const router = useRouter();
  const [approvalUrl, setApprovalUrl] = useState(initialApprovalUrl);
  const [sendConfirmation, setSendConfirmation] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<'send' | 'void' | null>(null);

  async function handleSend() {
    setError(null);
    setPending('send');
    try {
      const response = await fetch(`/api/change-orders/${id}/send`, {
        method: 'POST',
      });
      const data = (await response.json().catch(() => ({}))) as {
        approvalUrl?: string;
        error?: string;
      };
      if (!response.ok) {
        setError(data.error || 'Could not send this change order. Please try again.');
        return;
      }
      if (data.approvalUrl) setApprovalUrl(data.approvalUrl);
      setSendConfirmation(true);
      router.refresh();
    } catch {
      setError('Could not send this change order. Please try again.');
    } finally {
      setPending(null);
    }
  }

  async function handleVoid() {
    setError(null);
    setPending('void');
    try {
      const response = await fetch(`/api/change-orders/${id}/void`, {
        method: 'POST',
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        setError(data.error || 'Could not void this change order. Please try again.');
        return;
      }
      router.refresh();
    } catch {
      setError('Could not void this change order. Please try again.');
    } finally {
      setPending(null);
    }
  }

  async function handleCopy() {
    if (!approvalUrl) return;
    try {
      await navigator.clipboard.writeText(approvalUrl);
      setCopied(true);
    } catch {
      setError('Copy failed. Select the link and copy it manually.');
    }
  }

  return (
    <div className="space-y-3">
      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-[#f3b4b4] bg-[#fff5f4] px-4 py-3 text-sm text-[#991b1b]"
        >
          {error}
        </div>
      ) : null}

      {status === 'draft' ? (
        <div className="card p-4 sm:p-5">
          <p className="text-sm leading-relaxed text-muted">
            Once sent, this version is frozen. To change it, void it and create a
            new change order.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href={`/change-orders/${id}/edit`} className="btn btn-secondary">
              Edit draft
            </a>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSend}
              disabled={pending !== null}
            >
              {pending === 'send' ? 'Sending…' : 'Send for approval'}
            </button>
          </div>
        </div>
      ) : null}

      {status === 'sent' || (status === 'draft' && sendConfirmation) ? (
        <div className="card p-4 sm:p-5">
          {sendConfirmation || status === 'sent' ? (
            <p
              role="status"
              className="mb-3 rounded-xl border border-[#a7ddb8] bg-[#f1fbf4] px-3 py-2 text-sm leading-relaxed text-[#14532d]"
            >
              Link ready. Send it by text or email — or copy it here.
            </p>
          ) : null}

          {approvalUrl ? (
            <>
              <label htmlFor="approval-link" className="label">
                Approval link
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
                <input
                  id="approval-link"
                  readOnly
                  className="input font-mono text-xs"
                  value={approvalUrl}
                  onFocus={(event) => event.currentTarget.select()}
                />
                <button
                  type="button"
                  className="btn btn-primary shrink-0"
                  onClick={handleCopy}
                >
                  {copied ? 'Copied' : 'Copy approval link'}
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted">Approval link is not available yet.</p>
          )}

          {status === 'sent' ? (
            <div className="mt-4">
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleVoid}
                disabled={pending !== null}
              >
                {pending === 'void' ? 'Voiding…' : 'Void change order'}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

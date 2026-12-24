'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type ApprovalDecisionProps = {
  token: string;
};

type FieldErrors = Partial<Record<'name' | 'consent' | 'comment' | 'decision', string>>;

const INTEGRITY_ERROR =
  'Integrity check failed. Contact the business before relying on this record.';

export function ApprovalDecision({ token }: ApprovalDecisionProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [consent, setConsent] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<'approved' | 'declined' | null>(null);

  function validate(decision: 'approved' | 'declined'): FieldErrors {
    const errors: FieldErrors = {};
    if (name.trim().length < 2) {
      errors.name = 'Enter your full name (at least 2 characters).';
    }
    if (decision === 'approved' && !consent) {
      errors.consent = 'Check the consent box to approve this change order.';
    }
    return errors;
  }

  async function submit(decision: 'approved' | 'declined') {
    setError(null);
    const clientErrors = validate(decision);
    setFieldErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    setPending(decision);
    try {
      const response = await fetch(`/api/approve/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          name: name.trim(),
          consent,
          comment,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        errors?: Array<{ path: string; message: string }>;
      };

      if (response.ok) {
        router.refresh();
        return;
      }

      if (response.status === 409) {
        setError('This change order has already been decided.');
        router.refresh();
        return;
      }

      if (response.status === 422) {
        setError(INTEGRITY_ERROR);
        return;
      }

      if (data.errors?.length) {
        const nextErrors: FieldErrors = {};
        for (const issue of data.errors) {
          if (
            issue.path === 'name' ||
            issue.path === 'consent' ||
            issue.path === 'comment' ||
            issue.path === 'decision'
          ) {
            nextErrors[issue.path] = issue.message;
          }
        }
        setFieldErrors(nextErrors);
      }
      setError(data.error || 'Could not record your decision. Please try again.');
    } catch {
      setError('Could not record your decision. Please try again.');
    } finally {
      setPending(null);
    }
  }

  return (
    <section
      id="decision-panel"
      className="card card-paper scroll-mt-4 p-5 sm:p-7"
      aria-labelledby="decision-panel-heading"
    >
      <p className="eyebrow">
        Your decision
      </p>
      <h2
        id="decision-panel-heading"
        className="mt-1 font-serif text-2xl leading-tight"
      >
        Approve or decline
      </h2>

      <div className="mt-5 space-y-4">
        {error ? (
          <div
            role="alert"
            className="border border-[#dfb6b1] bg-[#fbf0ee] px-4 py-3 text-sm leading-relaxed text-[#94312b]"
          >
            {error}
          </div>
        ) : null}

        <div>
          <label htmlFor="decision-name" className="label">
            Full name
          </label>
          <input
            id="decision-name"
            name="name"
            type="text"
            autoComplete="name"
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? 'decision-name-error' : undefined}
          />
          {fieldErrors.name ? (
            <p id="decision-name-error" className="field-error">
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="decision-comment" className="label">
            Comment (optional)
          </label>
          <textarea
            id="decision-comment"
            name="comment"
            className="input textarea"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            aria-invalid={Boolean(fieldErrors.comment)}
            aria-describedby={
              fieldErrors.comment ? 'decision-comment-error' : 'decision-comment-hint'
            }
          />
          <p id="decision-comment-hint" className="hint">
            Tell the business why (optional).
          </p>
          {fieldErrors.comment ? (
            <p id="decision-comment-error" className="field-error">
              {fieldErrors.comment}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="decision-consent"
            className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-[2px] border border-line-strong bg-paper p-3 text-sm leading-relaxed"
          >
            <input
              id="decision-consent"
              name="consent"
              type="checkbox"
              className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--approve)]"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              aria-invalid={Boolean(fieldErrors.consent)}
              aria-describedby={
                fieldErrors.consent ? 'decision-consent-error' : undefined
              }
            />
            <span>
              I approve this change order and authorize the additional work and
              amount shown above.
            </span>
          </label>
          {fieldErrors.consent ? (
            <p id="decision-consent-error" className="field-error">
              {fieldErrors.consent}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row-reverse">
          <button
            type="button"
            className="btn btn-approve w-full sm:flex-1"
            onClick={() => submit('approved')}
            disabled={pending !== null}
          >
            {pending === 'approved' ? 'Approving…' : 'Approve change order'}
          </button>
          <button
            type="button"
            className="btn btn-secondary w-full sm:flex-1"
            onClick={() => submit('declined')}
            disabled={pending !== null}
          >
            {pending === 'declined' ? 'Declining…' : 'Decline'}
          </button>
        </div>
      </div>
    </section>
  );
}

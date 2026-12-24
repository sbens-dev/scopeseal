'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatCents } from '@/lib/format';

export type ChangeOrderFormInitial = {
  title?: string;
  clientName?: string;
  clientEmail?: string | null;
  projectName?: string;
  description?: string | null;
  items?: Array<{
    description: string;
    quantity: number;
    unitPriceCents: number;
  }>;
};

type ChangeOrderFormProps = {
  mode: 'create' | 'edit';
  id?: string;
  initial?: ChangeOrderFormInitial;
};

type RowState = {
  key: string;
  description: string;
  quantity: string;
  unitPrice: string;
};

type ApiIssue = { path: string; message: string };

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="field-error" role="alert">
      {message}
    </p>
  );
}

export function ChangeOrderForm({ mode, id, initial }: ChangeOrderFormProps) {
  const router = useRouter();
  const initialRows: RowState[] =
    initial?.items && initial.items.length > 0
      ? initial.items.map((item, index) => ({
          key: `initial-${index}`,
          description: item.description,
          quantity: String(item.quantity),
          unitPrice: (item.unitPriceCents / 100).toFixed(2),
        }))
      : [{ key: 'initial-0', description: '', quantity: '1', unitPrice: '' }];
  const nextKey = useRef(initialRows.length);

  const [title, setTitle] = useState(initial?.title ?? '');
  const [clientName, setClientName] = useState(initial?.clientName ?? '');
  const [clientEmail, setClientEmail] = useState(initial?.clientEmail ?? '');
  const [projectName, setProjectName] = useState(initial?.projectName ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [rows, setRows] = useState<RowState[]>(initialRows);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const liveTotalCents = rows.reduce((sum, row) => {
    const quantity = Number(row.quantity);
    const price = Number(row.unitPrice);
    if (!Number.isFinite(quantity) || quantity < 0) return sum;
    if (!Number.isFinite(price) || price < 0) return sum;
    return sum + Math.round(quantity * Math.round(price * 100));
  }, 0);

  function updateRow(key: string, patch: Partial<RowState>) {
    setRows((current) =>
      current.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    );
  }

  function addRow() {
    const key = `row-${nextKey.current}`;
    nextKey.current += 1;
    setRows((current) => [
      ...current,
      { key, description: '', quantity: '1', unitPrice: '' },
    ]);
  }

  function removeRow(key: string) {
    setRows((current) =>
      current.length > 1 ? current.filter((row) => row.key !== key) : current,
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBanner(null);
    setFieldErrors({});
    setSaving(true);

    const payload = {
      title,
      clientName,
      clientEmail,
      projectName,
      description,
      items: rows.map((row) => ({
        description: row.description,
        quantity: Number(row.quantity),
        unitPriceCents: Math.round(Number(row.unitPrice) * 100),
      })),
    };

    try {
      const url =
        mode === 'edit' && id ? `/api/change-orders/${id}` : '/api/change-orders';
      const response = await fetch(url, {
        method: mode === 'edit' ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as {
        changeOrder?: { id: string };
        error?: string;
        errors?: ApiIssue[];
      };

      if (!response.ok) {
        const nextErrors: Record<string, string> = {};
        for (const issue of data.errors ?? []) {
          nextErrors[issue.path] = issue.message;
        }
        setFieldErrors(nextErrors);
        setBanner(data.error || 'Could not save this draft. Please try again.');
        return;
      }

      const savedId = data.changeOrder?.id ?? id;
      if (savedId) {
        router.push(`/change-orders/${savedId}`);
        router.refresh();
      } else {
        router.push('/dashboard');
        router.refresh();
      }
    } catch {
      setBanner('Could not save this draft. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {banner ? (
        <div
          role="alert"
          className="rounded-xl border border-[#f3b4b4] bg-[#fff5f4] px-4 py-3 text-sm leading-relaxed text-[#991b1b]"
        >
          {banner}
        </div>
      ) : null}

      <section className="card p-4 sm:p-6" aria-labelledby="client-details-heading">
        <h2
          id="client-details-heading"
          className="font-serif text-2xl leading-tight"
        >
          Client details
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="client-name" className="label">
              Client name
            </label>
            <input
              id="client-name"
              name="clientName"
              type="text"
              className="input"
              autoComplete="name"
              value={clientName}
              onChange={(event) => setClientName(event.target.value)}
              aria-invalid={Boolean(fieldErrors.clientName)}
              aria-describedby={
                fieldErrors.clientName ? 'client-name-error' : undefined
              }
            />
            <FieldError id="client-name-error" message={fieldErrors.clientName} />
          </div>
          <div>
            <label htmlFor="client-email" className="label">
              Client email (optional)
            </label>
            <input
              id="client-email"
              name="clientEmail"
              type="email"
              className="input"
              autoComplete="email"
              value={clientEmail}
              onChange={(event) => setClientEmail(event.target.value)}
              aria-invalid={Boolean(fieldErrors.clientEmail)}
              aria-describedby={
                fieldErrors.clientEmail ? 'client-email-error' : undefined
              }
            />
            <FieldError id="client-email-error" message={fieldErrors.clientEmail} />
          </div>
        </div>
      </section>

      <section className="card p-4 sm:p-6" aria-labelledby="project-details-heading">
        <h2
          id="project-details-heading"
          className="font-serif text-2xl leading-tight"
        >
          Project details
        </h2>
        <div className="mt-4 grid gap-4">
          <div>
            <label htmlFor="order-title" className="label">
              Title
            </label>
            <input
              id="order-title"
              name="title"
              type="text"
              className="input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={fieldErrors.title ? 'order-title-error' : undefined}
            />
            <FieldError id="order-title-error" message={fieldErrors.title} />
          </div>
          <div>
            <label htmlFor="project-name" className="label">
              Project name
            </label>
            <input
              id="project-name"
              name="projectName"
              type="text"
              className="input"
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
              aria-invalid={Boolean(fieldErrors.projectName)}
              aria-describedby={
                fieldErrors.projectName ? 'project-name-error' : undefined
              }
            />
            <FieldError id="project-name-error" message={fieldErrors.projectName} />
          </div>
        </div>
      </section>

      <section className="card p-4 sm:p-6" aria-labelledby="line-items-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="line-items-heading" className="font-serif text-2xl leading-tight">
            Line items
          </h2>
          <button type="button" className="btn btn-secondary" onClick={addRow}>
            Add line item
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {rows.map((row, index) => {
            const descError = fieldErrors[`items.${index}.description`];
            const qtyError = fieldErrors[`items.${index}.quantity`];
            const priceError = fieldErrors[`items.${index}.unitPriceCents`];
            return (
              <div
                key={row.key}
                className="rounded-2xl border border-line bg-paper/60 p-3 sm:p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                    Line {index + 1}
                  </p>
                  <button
                    type="button"
                    className="btn btn-secondary px-3 py-2 text-sm"
                    onClick={() => removeRow(row.key)}
                    disabled={rows.length === 1}
                    aria-label={`Remove line item ${index + 1}`}
                  >
                    Remove
                  </button>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_100px_150px]">
                  <div>
                    <label htmlFor={`item-description-${row.key}`} className="label">
                      Description
                    </label>
                    <input
                      id={`item-description-${row.key}`}
                      type="text"
                      className="input"
                      value={row.description}
                      onChange={(event) =>
                        updateRow(row.key, { description: event.target.value })
                      }
                      aria-invalid={Boolean(descError)}
                      aria-describedby={
                        descError ? `item-description-error-${row.key}` : undefined
                      }
                    />
                    {descError ? (
                      <p
                        id={`item-description-error-${row.key}`}
                        className="field-error"
                      >
                        {descError}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <label htmlFor={`item-quantity-${row.key}`} className="label">
                      Quantity
                    </label>
                    <input
                      id={`item-quantity-${row.key}`}
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={999}
                      step={1}
                      className="input"
                      value={row.quantity}
                      onChange={(event) =>
                        updateRow(row.key, { quantity: event.target.value })
                      }
                      aria-invalid={Boolean(qtyError)}
                      aria-describedby={
                        qtyError ? `item-quantity-error-${row.key}` : undefined
                      }
                    />
                    {qtyError ? (
                      <p id={`item-quantity-error-${row.key}`} className="field-error">
                        {qtyError}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <label htmlFor={`item-price-${row.key}`} className="label">
                      Unit price (USD)
                    </label>
                    <input
                      id={`item-price-${row.key}`}
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="0.01"
                      className="input"
                      value={row.unitPrice}
                      onChange={(event) =>
                        updateRow(row.key, { unitPrice: event.target.value })
                      }
                      aria-invalid={Boolean(priceError)}
                      aria-describedby={
                        priceError ? `item-price-error-${row.key}` : undefined
                      }
                    />
                    {priceError ? (
                      <p id={`item-price-error-${row.key}`} className="field-error">
                        {priceError}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
          {fieldErrors.items ? (
            <p className="field-error" role="alert">
              {fieldErrors.items}
            </p>
          ) : null}
        </div>
      </section>

      <section className="card p-4 sm:p-6" aria-labelledby="notes-heading">
        <h2 id="notes-heading" className="font-serif text-2xl leading-tight">
          Notes
        </h2>
        <div className="mt-4">
          <label htmlFor="order-description" className="label">
            Description / notes (optional)
          </label>
          <textarea
            id="order-description"
            name="description"
            className="input textarea"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={
              fieldErrors.description ? 'order-description-error' : undefined
            }
          />
          <FieldError
            id="order-description-error"
            message={fieldErrors.description}
          />
        </div>
      </section>

      <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-paper/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-5 sm:pb-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
              Draft total
            </p>
            <p className="font-mono text-xl font-semibold tabular-nums">
              {formatCents(liveTotalCents)}
            </p>
          </div>
          <button
            type="submit"
            className="btn btn-primary min-h-11 shrink-0"
            disabled={saving}
          >
            {saving ? 'Saving…' : 'Save draft'}
          </button>
        </div>
      </div>
    </form>
  );
}

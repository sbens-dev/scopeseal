import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import {
  getDashboardSummary,
  getDb,
  listChangeOrders,
} from '@/lib/repository';
import {
  formatAverageApprovalTime,
  formatCents,
  formatDateTimeUtc,
} from '@/lib/format';
import { StatusBadge } from '@/components/status-badge';
import { LogoutButton } from '@/components/logout-button';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const session = await getSessionUser();
  if (!session) redirect('/login');

  const db = getDb();
  const orders = listChangeOrders(db, session.workspace.id);
  const summary = getDashboardSummary(db, session.workspace.id);

  return (
    <div className="min-h-screen">
      <header className="border-b border-line-strong bg-surface/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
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
            <span>Workspace ledger</span>
          </span>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10"
      >
        <div className="flex flex-col gap-4 border-b border-line-strong pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Workspace</p>
            <h1 className="mt-1.5 font-serif text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              {session.workspace.name}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/change-orders/new" className="btn btn-primary">
              New change order
            </Link>
            <LogoutButton />
          </div>
        </div>

        <section
          aria-label="Summary"
          className="mt-6 grid gap-px overflow-hidden border border-line-strong bg-line-strong sm:grid-cols-3"
        >
          <div className="bg-surface p-5">
            <p className="eyebrow">Outstanding</p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums tracking-tight">
              {formatCents(summary.outstandingCents)}
            </p>
          </div>
          <div className="bg-surface p-5">
            <p className="eyebrow">Approved this month</p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums tracking-tight">
              {formatCents(summary.approvedThisMonthCents)}
            </p>
          </div>
          <div className="bg-surface p-5">
            <p className="eyebrow">Average approval time</p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums tracking-tight">
              {formatAverageApprovalTime(summary.averageApprovalTimeMs)}
            </p>
          </div>
        </section>

        <section className="mt-10" aria-labelledby="orders-heading">
          <div className="flex items-end justify-between gap-4 border-b border-line-strong pb-3">
            <h2 id="orders-heading" className="font-serif text-3xl leading-none tracking-tight">
              Change orders
            </h2>
            <span className="font-mono text-xs text-muted">
              {orders.length} {orders.length === 1 ? 'record' : 'records'}
            </span>
          </div>

          {orders.length === 0 ? (
            <div className="card mt-5 p-8 text-center">
              <p className="mx-auto max-w-md text-sm leading-relaxed text-muted">
                No change orders yet. Create one before the next ‘while you’re
                here…’ turns into free work.
              </p>
              <Link href="/change-orders/new" className="btn btn-primary mt-5">
                New change order
              </Link>
            </div>
          ) : (
            <>
              <div className="mt-4 space-y-3 md:hidden">
                {orders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/change-orders/${order.id}`}
                    className="card card-paper block p-4 transition-colors hover:border-ink-soft active:bg-paper/70"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-xs tracking-wide text-muted">
                          {order.number}
                        </p>
                        <p className="mt-1.5 text-balance font-semibold leading-snug break-words">
                          {order.title}
                        </p>
                        <p className="mt-1 text-sm text-muted break-words">
                          {order.clientName} · {order.projectName}
                        </p>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>
                    <div className="mt-3 flex items-end justify-between gap-3 border-t border-line-strong pt-3">
                      <div>
                        <p className="font-mono text-lg font-semibold tabular-nums">
                          {formatCents(order.totalCents)}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          Updated {formatDateTimeUtc(order.updatedAt)}
                        </p>
                      </div>
                      <span className="inline-flex min-h-11 items-center text-sm font-semibold text-accent">
                        View →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="card mt-4 hidden overflow-hidden md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line-strong bg-paper/80 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Number
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Title / client
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Project
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Status
                      </th>
                      <th scope="col" className="px-4 py-3 text-right font-semibold">
                        Total
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Last updated
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr
                        key={order.id}
                        className="border-b border-line last:border-b-0 hover:bg-paper/60"
                      >
                        <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">
                          {order.number}
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            href={`/change-orders/${order.id}`}
                            className="font-semibold underline decoration-line-strong underline-offset-4 hover:text-accent"
                          >
                            {order.title}
                          </Link>
                          <p className="mt-0.5 text-xs text-muted">
                            {order.clientName}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-muted">{order.projectName}</td>
                        <td className="px-4 py-3">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                          {formatCents(order.totalCents)}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted whitespace-nowrap">
                          {formatDateTimeUtc(order.updatedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

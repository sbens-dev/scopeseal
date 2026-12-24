import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getChangeOrderDetail, getDb } from '@/lib/repository';
import { ChangeOrderForm } from '@/components/change-order-form';

export const dynamic = 'force-dynamic';

type PageProps = { params: Promise<{ id: string }> };

export default async function EditChangeOrderPage({ params }: PageProps) {
  const { id } = await params;
  const session = await getSessionUser();
  if (!session) redirect('/login');

  const detail = getChangeOrderDetail(getDb(), session.workspace.id, id);
  if (!detail) notFound();
  if (detail.status !== 'draft') redirect(`/change-orders/${id}`);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <Link href={`/change-orders/${id}`} className="link inline-flex min-h-11 items-center text-sm">
        ← Change order {detail.number}
      </Link>
      <h1 className="mt-4 text-balance font-serif text-3xl leading-tight sm:text-4xl">
        Edit draft
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Only drafts can be edited. Saving updates this draft without changing its
        change order number.
      </p>
      <div className="mt-6">
        <ChangeOrderForm
          mode="edit"
          id={detail.id}
          initial={{
            title: detail.title,
            clientName: detail.clientName,
            clientEmail: detail.clientEmail,
            projectName: detail.projectName,
            description: detail.description,
            items: detail.items.map((item) => ({
              description: item.description,
              quantity: item.quantity,
              unitPriceCents: item.unitPriceCents,
            })),
          }}
        />
      </div>
    </main>
  );
}

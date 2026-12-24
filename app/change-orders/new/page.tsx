import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { ChangeOrderForm } from '@/components/change-order-form';

export const dynamic = 'force-dynamic';

export default async function NewChangeOrderPage() {
  const session = await getSessionUser();
  if (!session) redirect('/login');

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <Link href="/dashboard" className="link inline-flex min-h-11 items-center text-sm">
        ← Dashboard
      </Link>
      <h1 className="mt-4 text-balance font-serif text-3xl leading-tight sm:text-4xl">
        New change order
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Write the extra scope and price. Save it as a draft, review it, then send a
        private approval link.
      </p>
      <div className="mt-6">
        <ChangeOrderForm mode="create" />
      </div>
    </main>
  );
}

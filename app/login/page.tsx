import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionUser, isDemoLoginEnabled } from '@/lib/auth';
import { LoginForm } from '@/components/login-form';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const session = await getSessionUser();
  if (session) redirect('/dashboard');

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-10">
      <Link href="/" className="link mb-6 inline-flex min-h-11 items-center self-start text-sm">
        ← Back to ScopeSeal
      </Link>

      <div className="card p-5 sm:p-7">
        <p className="font-serif text-3xl leading-none tracking-tight">ScopeSeal</p>
        <h1 className="mt-4 font-serif text-3xl leading-tight">Owner login</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Sign in to create change orders, send private approval links, and review
          audit receipts.
        </p>

        <div className="mt-5 rounded-xl border border-line bg-paper px-4 py-3 text-sm leading-relaxed">
          <p className="font-semibold">Demo credentials</p>
          <p className="mt-1 font-mono text-xs break-all">
            demo@scopeseal.app
            <br />
            ScopeSeal-demo-2026
          </p>
        </div>

        <div className="mt-5">
          <LoginForm demoLoginEnabled={isDemoLoginEnabled()} />
        </div>
      </div>
    </main>
  );
}

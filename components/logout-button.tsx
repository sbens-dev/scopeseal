'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleLogout() {
    setPending(true);
    try {
      await fetch('/api/logout', { method: 'POST' });
    } finally {
      setPending(false);
      router.push('/login');
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      className="btn btn-secondary"
      onClick={handleLogout}
      disabled={pending}
    >
      {pending ? 'Signing out…' : 'Sign out'}
    </button>
  );
}

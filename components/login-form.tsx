'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type LoginFormProps = {
  demoLoginEnabled: boolean;
};

const LOGIN_ERROR =
  'That email and password combination did not work. Check the demo credentials or try again.';

export function LoginForm({ demoLoginEnabled }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('demo@scopeseal.app');
  const [password, setPassword] = useState('ScopeSeal-demo-2026');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<'password' | 'demo' | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending('password');
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        setError(LOGIN_ERROR);
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError(LOGIN_ERROR);
    } finally {
      setPending(null);
    }
  }

  async function handleDemoLogin() {
    setError(null);
    setPending('demo');
    try {
      const response = await fetch('/api/demo-login', { method: 'POST' });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        setError(data.error || LOGIN_ERROR);
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError(LOGIN_ERROR);
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error ? (
          <div
            role="alert"
            className="rounded-xl border border-[#f3b4b4] bg-[#fff5f4] px-4 py-3 text-sm leading-relaxed text-[#991b1b]"
          >
            {error}
          </div>
        ) : null}

        <div>
          <label htmlFor="login-email" className="label">
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="input"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <div>
          <label htmlFor="login-password" className="label">
            Password
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="input"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary w-full"
          disabled={pending !== null}
        >
          {pending === 'password' ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      {demoLoginEnabled ? (
        <button
          type="button"
          className="btn btn-secondary w-full"
          onClick={handleDemoLogin}
          disabled={pending !== null}
        >
          {pending === 'demo' ? 'Opening demo…' : 'Use demo account'}
        </button>
      ) : null}
    </div>
  );
}

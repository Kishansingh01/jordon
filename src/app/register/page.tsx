'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const payload = {
      name: String(formData.get('name') ?? ''),
      email: String(formData.get('email') ?? ''),
      password: String(formData.get('password') ?? ''),
      currencyPreference: String(formData.get('currencyPreference') ?? 'USD'),
    };

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to create account.');
      }

      router.push('/dashboard');
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell page">
      <section className="card page-card">
        <div className="topbar">
          <div>
            <h1 style={{ fontSize: '2.2rem', marginBottom: 8 }}>Create account</h1>
            <p className="lead" style={{ marginBottom: 0 }}>
              Start tracking income, expenses, and budgets.
            </p>
          </div>
          <Link className="button button-secondary" href="/login">
            Sign in
          </Link>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" type="text" autoComplete="name" />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" required minLength={8} />
          </div>
          <div className="field">
            <label htmlFor="currencyPreference">Preferred currency</label>
            <input id="currencyPreference" name="currencyPreference" type="text" defaultValue="USD" maxLength={3} />
          </div>
          {error ? <div className="notice notice-error">{error}</div> : null}
          <button className="button button-primary" type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
      </section>
    </main>
  );
}

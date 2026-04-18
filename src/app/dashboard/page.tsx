import { redirect } from 'next/navigation';
import { getSessionUserFromCookies } from '@/lib/auth';
import Link from 'next/link';

export default async function DashboardPage() {
  const sessionUser = await getSessionUserFromCookies();

  if (!sessionUser) {
    redirect('/login');
  }

  return (
    <main className="shell page">
      <section className="card panel stack">
        <div className="topbar">
          <div>
            <span className="kicker">Authenticated area</span>
            <h1 style={{ fontSize: '2.2rem', marginBottom: 8 }}>Dashboard scaffold</h1>
            <p className="lead" style={{ marginBottom: 0 }}>
              This page is ready for protected financial summaries, reports, and budgets.
            </p>
            <p className="lead" style={{ marginBottom: 0, marginTop: 10 }}>
              Signed in as {sessionUser.email}.
            </p>
          </div>
          <div className="navlinks">
            <Link className="button button-secondary" href="/api/auth/me">
              Profile API
            </Link>
            <Link className="button button-secondary" href="/">
              Home
            </Link>
          </div>
        </div>

        <div className="metric-grid">
          <div className="metric">
            <label>Income</label>
            <strong>Coming next</strong>
          </div>
          <div className="metric">
            <label>Expenses</label>
            <strong>Coming next</strong>
          </div>
          <div className="metric">
            <label>Savings</label>
            <strong>Coming next</strong>
          </div>
        </div>
      </section>
    </main>
  );
}

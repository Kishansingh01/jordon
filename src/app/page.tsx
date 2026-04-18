import Link from 'next/link';

const highlights = [
  { label: 'Income streams', value: 'Multi-source tracking' },
  { label: 'Expense control', value: 'Category budgets' },
  { label: 'Insights', value: 'Monthly reporting' },
];

export default function HomePage() {
  return (
    <main className="shell page">
      <section className="hero">
        <div className="card hero-copy">
          <span className="kicker">Personal Finance Tracker</span>
          <h1>Clear money tracking for real financial decisions.</h1>
          <p className="lead">
            A Next.js and PostgreSQL foundation for tracking income, expenses,
            transactions, and budget goals with decimal-safe financial models and
            authenticated user workflows.
          </p>
          <div className="actions">
            <Link className="button button-primary" href="/register">
              Create account
            </Link>
            <Link className="button button-secondary" href="/login">
              Sign in
            </Link>
          </div>
        </div>

        <aside className="card panel stack">
          <h2>Phase 1 foundation</h2>
          <div className="metric-grid">
            {highlights.map((item) => (
              <div key={item.label} className="metric">
                <label>{item.label}</label>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
          <p className="lead" style={{ marginTop: 8 }}>
            The first implementation pass includes auth, Prisma schema design,
            profile management, and route scaffolding for the finance domain.
          </p>
        </aside>
      </section>
    </main>
  );
}

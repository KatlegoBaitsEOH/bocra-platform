import { Link } from 'react-router-dom';

export default function UnauthorizedPage() {
  return (
    <section className="section page-shell">
      <div className="container">
        <div className="card unauthorized-card">
          <h2>Access denied</h2>
          <p>This area is restricted by role-based access control.</p>
          <Link className="button button--primary" to="/">Return home</Link>
        </div>
      </div>
    </section>
  );
}

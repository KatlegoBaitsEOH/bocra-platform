import { Link } from 'react-router-dom';
import AdminAnalyticsDashboard from '../../admin/AdminAnalyticsDashboard';

export default function AdminDashboardPage() {
  return (
    <>
      <div style={{ display: 'flex', gap: '1rem', padding: '1rem 1.5rem', background: 'var(--bg-panel)', borderBottom: '1px solid var(--border)' }}>
        <Link to="/admin/complaints" className="btn btn--primary" style={{ fontSize: '0.875rem', padding: '0.5rem 1.25rem' }}>
          Manage Complaints
        </Link>
        <Link to="/admin/license-applications" className="btn btn--secondary" style={{ fontSize: '0.875rem', padding: '0.5rem 1.25rem' }}>
          Licence Applications
        </Link>
      </div>
      <AdminAnalyticsDashboard />
    </>
  );
}

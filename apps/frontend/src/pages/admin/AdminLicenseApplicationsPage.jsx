import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/endpoints';

export default function AdminLicenseApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    adminApi.listLicenseApplications()
      .then(({ data }) => setApplications(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleDecision = async (id, status) => {
    setUpdating(id);
    try {
      await adminApi.updateLicenseApp(id, status);
      setApplications((prev) =>
        prev.map((a) => a.id === id ? { ...a, status } : a)
      );
    } catch (err) {
      alert('Failed to update application: ' + err.message);
    } finally {
      setUpdating(null);
    }
  };

  if (loading) return <div className="section page-shell"><div className="container">Loading applications…</div></div>;

  return (
    <section className="section page-shell">
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ color: 'var(--text-main)', marginBottom: '0.25rem' }}>Licence Applications</h2>
            <p style={{ color: 'var(--text-sub)' }}>{applications.length} application{applications.length !== 1 ? 's' : ''} submitted</p>
          </div>
          <Link to="/admin/dashboard" className="btn btn--secondary" style={{ fontSize: '0.875rem' }}>
            ← Back to Dashboard
          </Link>
        </div>

        {applications.length === 0 ? (
          <div className="card"><p>No licence applications submitted yet.</p></div>
        ) : (
          <div className="card">
            <div className="table-wrap">
              <table className="simple-table">
                <thead>
                  <tr>
                    <th>Business Name</th>
                    <th>Licence Type</th>
                    <th>Applicant</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((a) => (
                    <tr key={a.id}>
                      <td>{a.business_name}</td>
                      <td>{a.license_type}</td>
                      <td>
                        <div>{a.users?.name ?? '—'}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)' }}>{a.users?.email ?? ''}</div>
                      </td>
                      <td>
                        <span className={`status-pill status-pill--${String(a.status).toLowerCase()}`}>
                          {a.status}
                        </span>
                      </td>
                      <td>{new Date(a.created_at).toLocaleDateString()}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            className="btn btn--primary"
                            style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}
                            disabled={updating === a.id || a.status === 'APPROVED'}
                            onClick={() => handleDecision(a.id, 'APPROVED')}
                          >
                            Approve
                          </button>
                          <button
                            className="btn btn--secondary"
                            style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}
                            disabled={updating === a.id || a.status === 'REJECTED'}
                            onClick={() => handleDecision(a.id, 'REJECTED')}
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

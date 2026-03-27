import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi, complaintsApi } from '../../api/endpoints';

const STATUS_OPTIONS = ['PENDING', 'IN_REVIEW', 'RESOLVED', 'CLOSED'];

const STATUS_LABELS = {
  PENDING: 'Complaint received — under review',
  IN_REVIEW: 'Complaint is being reviewed by BOCRA',
  RESOLVED: 'Complaint has been resolved',
  CLOSED: 'Complaint closed',
};

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi.listComplaints()
      .then(({ data }) => setComplaints(data))
      .catch((err) => { console.error(err); setError(err.message); })
      .finally(() => setLoading(false));
  }, []);

  const handleExpand = async (id) => {
    if (expandedId === id) { setExpandedId(null); return; }
    setExpandedId(id);
    const already = complaints.find((c) => c.id === id);
    if (already?.timeline?.length) return;
    try {
      const { data: timeline } = await adminApi.getComplaintTimeline(id);
      setComplaints((prev) => prev.map((c) => c.id === id ? { ...c, timeline } : c));
    } catch { /* no timeline entries */ }
  };

  const handleStatusChange = async (id, status) => {
    setUpdating(id);
    try {
      await complaintsApi.updateStatus(id, { status, timelineLabel: STATUS_LABELS[status] });
      setComplaints((prev) =>
        prev.map((c) => c.id === id ? {
          ...c, status,
          timeline: [...(c.timeline ?? []), { label: STATUS_LABELS[status], date: new Date().toISOString() }],
        } : c)
      );
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    } finally {
      setUpdating(null);
    }
  };

  if (loading) return <div className="section page-shell"><div className="container">Loading complaints…</div></div>;
  if (error) return <div className="section page-shell"><div className="container"><p style={{ color: 'red' }}>Error: {error}</p></div></div>;

  return (
    <section className="section page-shell">
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ color: 'var(--text-main)', marginBottom: '0.25rem' }}>Complaint Management</h2>
            <p style={{ color: 'var(--text-sub)' }}>{complaints.length} complaint{complaints.length !== 1 ? 's' : ''} submitted</p>
          </div>
          <Link to="/admin/dashboard" className="btn btn--secondary" style={{ fontSize: '0.875rem' }}>
            ← Back to Dashboard
          </Link>
        </div>

        {complaints.length === 0 ? (
          <div className="card"><p>No complaints submitted yet.</p></div>
        ) : (
          <div className="card">
            <div className="table-wrap">
              <table className="simple-table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Citizen</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Update Status</th>
                    <th>Timeline</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((c) => (
                    <>
                      <tr key={c.id}>
                        <td>{c.reference_number}</td>
                        <td>
                          <div>{c.users?.name ?? '—'}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)' }}>{c.users?.email ?? ''}</div>
                        </td>
                        <td>{c.category}</td>
                        <td>
                          <span className={`status-pill status-pill--${String(c.status).toLowerCase()}`}>
                            {c.status}
                          </span>
                        </td>
                        <td>{new Date(c.created_at).toLocaleDateString()}</td>
                        <td>
                          <select
                            value={c.status}
                            disabled={updating === c.id}
                            onChange={(e) => handleStatusChange(c.id, e.target.value)}
                            style={{
                              padding: '0.3rem 0.5rem',
                              borderRadius: '6px',
                              border: '1px solid var(--border)',
                              background: 'var(--bg-panel)',
                              color: 'var(--text-main)',
                              cursor: 'pointer',
                            }}
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <button
                            className="btn btn--secondary"
                            style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}
                            onClick={() => handleExpand(c.id)}
                          >
                            {expandedId === c.id ? 'Hide' : 'View'}
                          </button>
                        </td>
                      </tr>
                      {expandedId === c.id && (
                        <tr key={`${c.id}-timeline`}>
                          <td colSpan="7" style={{ background: 'var(--bg-base)', padding: '1rem 1.5rem' }}>
                            <strong style={{ display: 'block', marginBottom: '0.5rem' }}>Title:</strong>
                            <p style={{ marginBottom: '1rem' }}>{c.title}</p>
                            <strong style={{ display: 'block', marginBottom: '0.5rem' }}>Description:</strong>
                            <p style={{ marginBottom: '1rem' }}>{c.description}</p>
                            <strong style={{ display: 'block', marginBottom: '0.5rem' }}>Timeline:</strong>
                            <div className="timeline timeline--compact">
                              {(c.timeline ?? []).map((step, i) => (
                                <div key={i} className="timeline__item">
                                  <span className="timeline__dot" />
                                  <div>
                                    <strong>{step.label}</strong>
                                    <p>{new Date(step.date).toLocaleString()}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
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

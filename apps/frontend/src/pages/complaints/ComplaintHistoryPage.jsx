import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '../../components/SectionHeader';
import { complaintsApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

export default function ComplaintHistoryPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [notification, setNotification] = useState('');

  useEffect(() => {
    let mounted = true;

    async function loadComplaints() {
      try {
        const { data } = await complaintsApi.list();
        if (mounted) setComplaints(Array.isArray(data) ? data : []);
      } catch {
        if (mounted) setComplaints([]);
      }
    }

    loadComplaints();

    if (!user?.id) return;
    const channel = supabase
      .channel('complaint-updates')
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'complaints',
        filter: `user_id=eq.${user.id}`,
      }, (payload) => {
        setComplaints((prev) =>
          prev.map((c) => c.id === payload.new.id ? { ...c, ...payload.new } : c)
        );
        setNotification(`Complaint ${payload.new.reference_number} status updated to ${payload.new.status}`);
        setTimeout(() => setNotification(''), 6000);
      })
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, [user]);

  const latestComplaint = useMemo(() => complaints[0] || null, [complaints]);

  return (
    <section className="section page-shell">
      <div className="container">
        {notification && (
          <div style={{
            background: 'var(--color-primary, #944955)', color: '#fff',
            padding: '0.75rem 1.25rem', borderRadius: '8px', marginBottom: '1rem',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <span>{notification}</span>
            <button onClick={() => setNotification('')} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.1rem' }}>✕</button>
          </div>
        )}
        {user?.role === 'OPERATOR' && (
          <div style={{
            background: 'rgba(26,82,118,0.1)', border: '1px solid rgba(26,82,118,0.3)',
            padding: '0.75rem 1.25rem', borderRadius: '8px', marginBottom: '1rem',
            color: 'var(--text-main)',
          }}>
            You are logged in as an <strong>Operator</strong>. Showing complaints associated with your account.
          </div>
        )}
        <SectionHeader
          eyebrow="My complaints"
          title="Track every complaint from one dashboard"
          text="This page is where your backend can later stream live complaint updates, officer notes, resolution timestamps, and workflow progression from submission to closure."
        />

        {latestComplaint?.timeline?.length ? (
          <div className="card timeline-card">
            <div className="timeline-card__header">
              <div>
                <h3>Latest complaint journey</h3>
                <p>{latestComplaint.reference_number} · {latestComplaint.title}</p>
              </div>
              <span className={`status-pill status-pill--${String(latestComplaint.status).toLowerCase()}`}>{latestComplaint.status}</span>
            </div>
            <div className="timeline timeline--compact">
              {latestComplaint.timeline.map((step) => (
                <div key={`${step.label}-${step.date}`} className="timeline__item">
                  <span className="timeline__dot" />
                  <div>
                    <strong>{step.label}</strong>
                    <p>{new Date(step.date).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="card">
          <h3>{user?.role === 'ADMIN' ? 'All complaints overview' : 'Your complaint history'}</h3>
          <div className="table-wrap">
            <table className="simple-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {complaints.length ? (
                  complaints.map((item) => (
                    <tr key={item.id}>
                      <td>{item.reference_number}</td>
                      <td>{item.title}</td>
                      <td>{item.category}</td>
                      <td>
                        <span className={`status-pill status-pill--${String(item.status).toLowerCase()}`}>{item.status}</span>
                      </td>
                      <td>{new Date(item.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5">No complaints found yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

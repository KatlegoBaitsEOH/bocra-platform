import { useState } from 'react';
import { complaintsApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { getMockComplaintByReference } from '../../utils/mockComplaints';

export default function ComplaintTracker() {
  const { user } = useAuth();
  const [reference, setReference] = useState('');
  const [complaint, setComplaint] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (event) => {
    event.preventDefault();
    setError('');
    setComplaint(null);
    setLoading(true);

    try {
      const { data } = await complaintsApi.getById(reference.trim());
      setComplaint(data);
    } catch {
      try {
        const fallback = getMockComplaintByReference(reference, user);
        setComplaint(fallback);
      } catch (err) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <article className="card">
      <h3>Track by reference number</h3>
      <p>Only signed-in account holders can track their own complaints. This keeps complaint data private.</p>
      <form className="track-form" onSubmit={handleTrack}>
        <input
          className="input"
          value={reference}
          onChange={(event) => setReference(event.target.value)}
          placeholder="Enter complaint reference number"
          required
        />
        <button className="button button--secondary" type="submit" disabled={loading}>
          {loading ? 'Checking...' : 'Track status'}
        </button>
      </form>

      {error && <p className="form-error">{error}</p>}

      {complaint && (
        <div className="tracker-result">
          <div className="tracker-result__header">
            <strong>{complaint.reference_number}</strong>
            <span className={`status-pill status-pill--${String(complaint.status).toLowerCase()}`}>{complaint.status}</span>
          </div>
          <p><strong>{complaint.title}</strong></p>
          <p>{complaint.description}</p>
          <div className="timeline">
            {(complaint.timeline || []).map((step) => (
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
      )}
    </article>
  );
}

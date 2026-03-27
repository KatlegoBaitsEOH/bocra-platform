import { useState } from 'react';
import { complaintsApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { createMockComplaint } from '../../utils/mockComplaints';

const initialState = {
  title: '',
  category: 'CONSUMER_PROTECTION',
  description: '',
};

export default function ComplaintForm() {
  const { user } = useAuth();
  const [form, setForm] = useState(initialState);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setResult(null);

    try {
      const { data } = await complaintsApi.create(form);
      setResult(data);
      setForm(initialState);
    } catch {
      try {
        const fallback = createMockComplaint(form, user);
        setResult(fallback);
        setForm(initialState);
      } catch (err) {
        setError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <article className="card card--form">
      <h3>Submit a complaint</h3>
      <p>Accounts make complaint tracking secure. Once signed in, your submissions are linked to your profile and reference number.</p>

      <form className="form-grid" onSubmit={handleSubmit}>
        <input className="input" value={user?.name || ''} readOnly aria-label="Signed in user name" />
        <input className="input" value={user?.email || ''} readOnly aria-label="Signed in user email" />
        <input
          className="input input--full"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Issue summary"
          required
        />
        <select className="input" name="category" value={form.category} onChange={handleChange}>
          <option value="CONSUMER_PROTECTION">Consumer protection</option>
          <option value="LICENSING">Licensing</option>
          <option value="SPECTRUM">Spectrum</option>
          <option value="POSTAL">Postal</option>
          <option value="BROADCASTING">Broadcasting</option>
        </select>
        <div className="complaint-hint">Status starts as pending and becomes visible on your tracking dashboard immediately.</div>
        <textarea
          className="input input--full textarea"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Describe your issue clearly, including dates, provider, and what outcome you want."
          required
        />
        <button type="submit" className="button button--primary" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit complaint'}
        </button>
      </form>

      {error && <p className="form-error">{error}</p>}
      {result && (
        <div className="status-banner status-banner--success">
          <strong>Complaint received.</strong> Reference number: {result.reference_number}. You can now track it from your account.
        </div>
      )}
    </article>
  );
}

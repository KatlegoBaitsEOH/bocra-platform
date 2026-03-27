import { useState } from 'react';
import { Link } from 'react-router-dom';
import SectionHeader from '../components/SectionHeader';
import { licensingApi } from '../api/endpoints';

const LICENSE_TYPES = [
  { value: 'OPERATOR',      label: 'Operator Licence' },
  { value: 'TYPE_APPROVAL', label: 'Type Approval' },
  { value: 'SPECTRUM',      label: 'Spectrum Licence' },
  { value: 'POSTAL',        label: 'Postal Licence' },
  { value: 'BROADCASTING',  label: 'Broadcasting Licence' },
];

export default function LicenseApplyPage() {
  const [businessName, setBusinessName] = useState('');
  const [licenseType, setLicenseType] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!businessName || !licenseType) { setError('All fields are required.'); return; }
    setLoading(true);
    setError('');
    try {
      const { data } = await licensingApi.apply({ businessName, licenseType });
      setSuccess(data.reference_number);
      setBusinessName('');
      setLicenseType('');
    } catch (err) {
      setError(err.message || 'Submission failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section page-shell">
      <div className="container" style={{ maxWidth: '640px' }}>
        <SectionHeader
          eyebrow="Licensing"
          title="Apply for a licence"
          text="Complete the form below to submit your licence application to BOCRA. You will receive a reference number upon submission."
        />

        {success ? (
          <div className="card" style={{ marginTop: '2rem', padding: '2rem' }}>
            <div style={{ padding: '1rem', background: 'rgba(46,125,50,0.1)', borderRadius: '8px', border: '1px solid rgba(46,125,50,0.3)', marginBottom: '1.5rem' }}>
              <strong style={{ color: '#2E7D32' }}>Application submitted successfully!</strong>
              <p style={{ margin: '0.5rem 0 0', fontSize: '0.875rem' }}>
                Reference number: <strong>{success}</strong>
              </p>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: 'var(--text-sub)' }}>
                BOCRA will review your application and contact you with further instructions.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button className="btn btn--secondary" onClick={() => setSuccess(null)}>
                Submit another
              </button>
              <Link to="/licensing" className="btn btn--primary">
                Back to Licensing
              </Link>
            </div>
          </div>
        ) : (
          <div className="card" style={{ marginTop: '2rem', padding: '2rem' }}>
            <form className="contact-form" onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Business / entity name"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
              <select
                value={licenseType}
                onChange={(e) => setLicenseType(e.target.value)}
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  background: 'var(--bg-panel)',
                  color: 'var(--text-main)',
                  width: '100%',
                }}
              >
                <option value="">Select licence type</option>
                {LICENSE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
              {error && (
                <p style={{ color: 'var(--color-error, #c0392b)', fontSize: '0.875rem' }}>{error}</p>
              )}
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn--primary" disabled={loading}>
                  {loading ? 'Submitting…' : 'Submit application'}
                </button>
                <Link to="/licensing" className="btn btn--secondary">
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}

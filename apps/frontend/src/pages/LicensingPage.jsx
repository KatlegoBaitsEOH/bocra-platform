import { useState } from 'react';
import { Link } from 'react-router-dom';
import SectionHeader from '../components/SectionHeader';
import { useAuth } from '../context/AuthContext';
import { licensingApi } from '../api/endpoints';

export default function LicensingPage() {
  const { isAuthenticated } = useAuth();
  const [licenseNo, setLicenseNo] = useState('');
  const [entityName, setEntityName] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async () => {
    if (!licenseNo && !entityName) {
      setError('Enter a licence number or entity name to search.');
      return;
    }
    setLoading(true);
    setError('');
    setResults(null);
    try {
      const { data } = await licensingApi.verify({ licenseNo, clientName: entityName });
      setResults(data);
    } catch (err) {
      setError(err.message || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="page-hero page-hero--licensing">
        <div className="container">
          <SectionHeader
            eyebrow="Licensing"
            title="Verification, applications and digital licence access"
            text="Visitors can verify information publicly. To start an application, store a licence in the digital wallet, or manage renewal activity, users sign in or create an account."
          />
          <div className="page-hero__actions">
            <Link to="/licensing/apply" className="btn btn--primary">Apply for a licence</Link>
            {!isAuthenticated && (
              <Link to="/auth/login" state={{ from: '/licensing/apply' }} className="btn btn--secondary">Sign in</Link>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container cards-grid cards-grid--2">
          <div className="card">
            <h3>Verify a licence</h3>
            <form className="contact-form" onSubmit={(e) => { e.preventDefault(); handleVerify(); }}>
              <input type="text" placeholder="Licence number" value={licenseNo} onChange={(e) => setLicenseNo(e.target.value)} />
              <input type="text" placeholder="Entity name" value={entityName} onChange={(e) => setEntityName(e.target.value)} />
              {error && <p style={{ color: 'var(--color-error, #c0392b)', fontSize: '0.875rem' }}>{error}</p>}
              <button type="submit" className="btn btn--primary" disabled={loading}>
                {loading ? 'Searching…' : 'Verify now'}
              </button>
            </form>
            {results !== null && (
              results.length === 0 ? (
                <p style={{ marginTop: '1rem', color: 'var(--text-sub)' }}>No licence found matching your search.</p>
              ) : (
                <div className="table-wrap" style={{ marginTop: '1rem' }}>
                  <table className="simple-table">
                    <thead>
                      <tr>
                        <th>Licence No</th>
                        <th>Entity</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th>Expiry</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((r) => (
                        <tr key={r.id}>
                          <td>{r.license_no}</td>
                          <td>{r.client_name}</td>
                          <td>{r.license_type}</td>
                          <td><span className={`status-pill status-pill--${String(r.status).toLowerCase()}`}>{r.status}</span></td>
                          <td>{r.expiration_date ? new Date(r.expiration_date).toLocaleDateString() : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}
            <p className="licensing-helper-text">Search by licence number or entity name to verify BOCRA records.</p>
          </div>

          <div className="card card--soft licensing-wallet-card">
            <h3>Digital licence wallet</h3>
            <p>
              Store approved licences digitally, confirm them through QR verification, and later add renewal reminders
              and account-based history.
            </p>
            <div className="wallet-preview">
              <div className="wallet-preview__card">
                <span className="wallet-preview__eyebrow">Approved licence</span>
                <strong>BOCRA digital wallet pass</strong>
                <p>Ready for QR verification and renewal notifications.</p>
              </div>
              <div className="wallet-preview__qr" aria-hidden="true">
                <span className="wallet-preview__scanline" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container cards-grid cards-grid--2">
          <div className="card">
            <h3>Apply for a licence</h3>
            <p>Submit a new licence application to BOCRA. You will need to sign in or create an account before applying.</p>
            <Link to="/licensing/apply" className="btn btn--primary" style={{ marginTop: '1rem', display: 'inline-block' }}>
              Apply for a licence →
            </Link>
          </div>

          <div className="card">
            <h3>Offline draft support</h3>
            <p>
              For lower-connectivity areas, application drafts can be saved locally and synced when connection is restored.
              This is a practical improvement that strengthens inclusion and real-world usability.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

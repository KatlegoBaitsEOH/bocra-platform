import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import SectionHeader from '../../components/SectionHeader';
import { useAuth } from '../../context/AuthContext';
import { siteImages } from '../../assets/siteImages';

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'CITIZEN' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectTo = location.state?.from || '/complaints';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register(form);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section auth-shell auth-shell--hero" style={{ backgroundImage: `linear-gradient(115deg, rgba(4, 11, 28, 0.92), rgba(7, 23, 52, 0.86)), url(${siteImages.heroWave})` }}>
      <div className="container auth-grid">
        <div>
          <SectionHeader
            eyebrow="Create account"
            title="Register once and track complaints securely"
            text="This flow matches your tech stack: JWT-ready, role-based, and easy to wire into the backend when it arrives."
          />
        </div>

        <form className="card auth-form card--glass" onSubmit={handleSubmit}>
          <h3>Create account</h3>
          <input className="input" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input className="input" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="CITIZEN">Citizen / complainant</option>
            <option value="OPERATOR">Operator</option>
          </select>
          {error && <p className="form-error">{error}</p>}
          <button className="button button--primary" type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</button>
          <p className="auth-inline-note">Already registered? <Link to="/auth/login">Sign in</Link>.</p>
        </form>
      </div>
    </section>
  );
}

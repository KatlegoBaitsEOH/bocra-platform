import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import SectionHeader from '../../components/SectionHeader';
import { useAuth } from '../../context/AuthContext';
import { siteImages } from '../../assets/siteImages';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectTo = location.state?.from || '/complaints';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await login(form);
      navigate(user.role === 'ADMIN' ? '/admin/dashboard' : redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section auth-shell auth-shell--hero" style={{ backgroundImage: `linear-gradient(115deg, rgba(4, 11, 28, 0.92), rgba(7, 23, 52, 0.86)), url(${siteImages.meshGlow})` }}>
      <div className="container auth-grid">
        <div>
          <SectionHeader
            eyebrow="Account access"
            title="Login first to access protected service workflows"
            text="Complaints are secured behind role-based access. Customers can sign in to file and track complaints, while administrators are routed to the BOCRA data dashboard."
          />
          <div className="card auth-help-card card--glass">
            <h3>Demo accounts</h3>
            <p><strong>Customer</strong>: citizen@example.com / Citizen123!</p>
            <p><strong>Administrator</strong>: admin@bocra.co.bw / Admin123!</p>
            <p className="auth-inline-note">Administrator accounts are hard-coded for the demo and cannot be created from the public registration form.</p>
          </div>
        </div>

        <form className="card auth-form card--glass" onSubmit={handleSubmit}>
          <h3>Login</h3>
          <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input className="input" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          {error && <p className="form-error">{error}</p>}
          <button className="button button--primary" type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
          <p className="auth-inline-note">No customer account yet? <Link to="/auth/register">Create one</Link>.</p>
        </form>
      </div>
    </section>
  );
}

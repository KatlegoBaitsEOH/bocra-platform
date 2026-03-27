import { NavLink } from 'react-router-dom';
import { useEffect } from 'react';
import SectionHeader from '../../components/SectionHeader';
import ComplaintForm from '../../components/complaints/ComplaintForm';
import ComplaintTracker from '../../components/complaints/ComplaintTracker';
import { useAuth } from '../../context/AuthContext';
import { siteImages } from '../../assets/siteImages';

export default function ComplaintsPortalPage() {
  const { user, logout } = useAuth();
  const dashboardLink = user?.role === 'ADMIN' ? '/admin/dashboard' : '/complaints/track';
  const dashboardLabel = user?.role === 'ADMIN' ? 'Go to dashboard' : 'My complaints';

  useEffect(() => () => {
    if (user?.role === 'ADMIN') logout();
  }, [logout, user]);

  return (
    <section className="section page-shell page-shell--hero" style={{ backgroundImage: `linear-gradient(115deg, rgba(5, 14, 34, 0.94), rgba(9, 34, 74, 0.84)), url(${siteImages.networkLines})` }}>
      <div className="container">
        <SectionHeader
          eyebrow="Complaints portal"
          title="Secure complaint submission and tracking"
          text="This area is protected by sign-in. Customers can file and track complaints securely, while administrators are redirected to the analytics dashboard after login."
        />

        <div className="cards-grid cards-grid--2 complaints-layout">
          <ComplaintForm />
          <ComplaintTracker />
        </div>

        <div className="complaints-workspace-wrap">
          <div className="complaints-workspace-card card--glass">
            <div>
              <p className="complaints-workspace__eyebrow">Signed in workspace</p>
              <h3 className="complaints-workspace__title">Role-based complaint access is active</h3>
              <p className="complaints-workspace__text">
                Customer actions stay inside the protected complaint experience. Admin accounts can return to analytics without crowding the main navigation.
              </p>
            </div>
            <div className="complaints-workspace__actions">
              <NavLink to={dashboardLink} className="btn btn--primary complaints-workspace__button">
                {dashboardLabel}
              </NavLink>
              <button
                type="button"
                onClick={logout}
                className="btn btn--secondary btn--glass complaints-workspace__button"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

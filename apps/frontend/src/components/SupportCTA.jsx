import { Link } from 'react-router-dom';
import { siteImages } from '../assets/siteImages';

export default function SupportCTA() {
  return (
    <section className="section">
      <div className="container cta-grid">
        <div className="cta-card cta-card--primary cta-card--media" style={{ backgroundImage: `linear-gradient(135deg, rgba(7, 22, 49, 0.88), rgba(7, 22, 49, 0.72)), url(${siteImages.supportTeam})` }}>
          <span className="eyebrow eyebrow--light">Support</span>
          <h2>Need help with a service?</h2>
          <p>Guide users to assisted support, chatbot tools, or service desks.</p>
          <Link to="/contact" className="button button--dark">Get Support</Link>
        </div>
        <div className="cta-card cta-card--media" style={{ backgroundImage: `linear-gradient(135deg, rgba(6, 18, 45, 0.92), rgba(12, 46, 92, 0.72)), url(${siteImages.fiberPurple})` }}>
          <span className="eyebrow eyebrow--light">Consumer Help</span>
          <h2>Submit or track a complaint</h2>
          <p>Connect this card to complaint APIs and self-service tracking later.</p>
          <Link to="/complaints" className="button button--secondary button--glass">Open Complaint Desk</Link>
        </div>
      </div>
    </section>
  );
}

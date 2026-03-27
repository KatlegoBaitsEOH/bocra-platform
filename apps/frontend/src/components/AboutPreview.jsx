import { Link } from 'react-router-dom';
import SectionHeader from './SectionHeader';
import { siteImages } from '../assets/siteImages';

export default function AboutPreview() {
  return (
    <section className="section section--muted">
      <div className="container split-grid split-grid--balanced">
        <div className="info-card info-card--warm info-card--media" style={{ backgroundImage: `linear-gradient(125deg, rgba(4, 16, 38, 0.82), rgba(7, 27, 67, 0.74)), url(${siteImages.supportTeam})` }}>
          <SectionHeader
            eyebrow="About BOCRA"
            title="A stronger public-facing identity without clutter"
            text="The platform can feel recognisably BOCRA while still behaving like a modern digital service: clearer wording, cleaner pathways and a more trustworthy visual system."
          />
          <Link to="/about" className="btn btn--secondary btn--glass">
            Open About Section
          </Link>
        </div>
        <div className="info-card info-card--plain info-card--stacked" style={{ backgroundImage: `linear-gradient(160deg, rgba(8, 20, 47, 0.04), rgba(17, 125, 182, 0.08)), url(${siteImages.networkLines})` }}>
          <ul className="feature-list feature-list--strong">
            <li>Unified profile, mandate, leadership and careers section</li>
            <li>Room for official notices, documents and public resources</li>
            <li>Backend-ready forms and verification pathways</li>
            <li>Floating chatbot for guided navigation support</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

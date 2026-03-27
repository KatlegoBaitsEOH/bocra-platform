import SectionHeader from '../components/SectionHeader';
import AboutSlider from '../components/AboutSlider';
import { siteImages } from '../assets/siteImages';

export default function AboutPage({ mode }) {
  if (mode === 'mandate') {
    return (
      <section className="section page-shell page-shell--hero" style={{ backgroundImage: `linear-gradient(115deg, rgba(5, 16, 37, 0.92), rgba(8, 31, 71, 0.82)), url(${siteImages.telecomTower})` }}>
        <div className="container">
          <SectionHeader
            eyebrow="Mandate"
            title="BOCRA mandate and public role"
            text="A cleaner public explanation of what BOCRA does, why it regulates these sectors, and where customers should go for support."
          />
          <div className="cards-grid cards-grid--3">
            <article className="card card--glass">
              <h3>Regulate and protect</h3>
              <p>Support fair, reliable and consumer-aware communications, broadcasting, postal and digital services.</p>
            </article>
            <article className="card card--glass">
              <h3>Enable better access</h3>
              <p>Make public information, applications and accountability easier to reach through one consistent service experience.</p>
            </article>
            <article className="card card--glass">
              <h3>Modernize service delivery</h3>
              <p>Reduce manual journeys through search, protected workflows, digital licence access and backend-ready integration points.</p>
            </article>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section page-shell page-shell--hero" style={{ backgroundImage: `linear-gradient(115deg, rgba(5, 16, 37, 0.92), rgba(8, 31, 71, 0.84)), url(${siteImages.supportTeam})` }}>
      <div className="container">
        <SectionHeader
          eyebrow="About BOCRA"
          title="Why this redesign exists"
          text="The revamp responds directly to the problem statement: cleaner service access, better usability, role-based journeys and a platform that can scale into real backend integration."
        />
        <AboutSlider />
      </div>
    </section>
  );
}

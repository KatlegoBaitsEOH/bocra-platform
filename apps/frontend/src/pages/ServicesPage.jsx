import { Link } from 'react-router-dom';
import ServicesGrid from '../components/ServicesGrid';
import SectionHeader from '../components/SectionHeader';
import { downloads, services, tenderCards } from '../data/mockData';

const serviceHubCards = [
  { title: 'Documents', text: 'Download forms, public guidance, reference files and customer-facing templates.', link: '/resources' },
  { title: 'Tenders', text: 'Access procurement notices and tender-related public information.', link: '/tenders' },
  { title: 'Mandate', text: 'Understand BOCRA’s regulatory role, scope and public responsibility.', link: '/mandate' },
  { title: 'Register BW', text: 'Move users into the connected registration pathway where relevant.', link: '/register-bw' },
];

export default function ServicesPage({ mode }) {
  if (mode === 'register') {
    return (
      <section className="section page-shell">
        <div className="container">
          <SectionHeader
            eyebrow="Register BW"
            title="Connected registration support"
            text="This area can link customers into the relevant business registration journey without crowding the top navigation."
          />
          <div className="card registerbw-card">
            <h3>Register BW integration point</h3>
            <p>
              Keep this inside the service layer so users only see it when they are looking for a connected registration task.
              It keeps the homepage cleaner while still making the service easy to find through smart search and the services hub.
            </p>
            <div className="page-hero__actions">
              <a href="#" className="btn btn--primary">Open Register BW connection</a>
              <Link to="/services" className="btn btn--secondary">Back to services</Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <SectionHeader
            eyebrow="Services"
            title="Public service access points"
            text="The services layer groups key tools, downloads and external pathways in one cleaner place instead of scattering them across the header."
          />
        </div>
      </section>
      <ServicesGrid items={services} />

      <section className="section section--tight">
        <div className="container">
          <SectionHeader
            eyebrow="Service hub"
            title="Important destinations kept inside services"
            text="This keeps the platform cleaner while still giving customers everything they need in one organized area."
          />
          <div className="cards-grid cards-grid--4">
            {serviceHubCards.map((item) => (
              <article key={item.title} className="card service-card service-card--linkable">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <Link to={item.link} className="service-card__cta">Open section</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container cards-grid cards-grid--2">
          <div className="card">
            <h3>Customer downloads</h3>
            <div className="resource-list">
              {downloads.slice(0, 4).map((item) => (
                <Link key={item.title} to={item.link} className="resource-list__item">
                  <strong>{item.title}</strong>
                  <span>{item.text}</span>
                </Link>
              ))}
            </div>
          </div>
          <div className="card">
            <h3>Tenders and notices</h3>
            <div className="resource-list">
              {tenderCards.map((item) => (
                <Link key={item.title} to="/tenders" className="resource-list__item">
                  <strong>{item.title}</strong>
                  <span>{item.text}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

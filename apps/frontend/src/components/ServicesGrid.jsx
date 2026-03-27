import { Link } from 'react-router-dom';
import SectionHeader from './SectionHeader';
import { siteImages } from '../assets/siteImages';

const cardImages = [
  siteImages.fiberClassic,
  siteImages.telecomTower,
  siteImages.meshGlow,
  siteImages.fiberClose,
  siteImages.networkLines,
  siteImages.heroWave,
  siteImages.fiberDetail,
  siteImages.fiberPurple,
  siteImages.supportTeam,
];

export default function ServicesGrid({ items }) {
  return (
    <section className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Services"
          title="Main public service areas"
          text="Built for quick scanning on desktop and mobile so customers can find the right task without fighting the navigation."
        />
        <div className="cards-grid cards-grid--3">
          {items?.length ? items.map((item, index) => (
            <article key={item.title} className="card service-card service-card--linkable service-card--media">
              <div
                className="service-card__image"
                style={{ backgroundImage: `linear-gradient(180deg, rgba(7, 18, 39, 0.08), rgba(7, 18, 39, 0.74)), url(${cardImages[index % cardImages.length]})` }}
              />
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <Link to={item.link || '/services'} className="service-card__cta">Open section</Link>
            </article>
          )) : <article className="card state-card"><h3>Services are being prepared</h3><p>This section is ready for BOCRA service records, downloadable forms and connected task flows.</p></article>}
        </div>
      </div>
    </section>
  );
}

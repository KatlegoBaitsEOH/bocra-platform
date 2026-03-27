import { Link } from 'react-router-dom';

export default function QuickActions({ items }) {
  return (
    <section className="section section--tight quick-links-section">
      <div className="container cards-grid cards-grid--4">
        {items?.length ? items.map((item) => (
          <Link key={item.title} to={item.link} className={`quick-card tone-${item.tone}`}>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </Link>
        )) : <article className="card state-card"><h3>Service shortcuts will appear here</h3><p>Quick public actions can be connected once the live BOCRA service map is available.</p></article>}
      </div>
    </section>
  );
}

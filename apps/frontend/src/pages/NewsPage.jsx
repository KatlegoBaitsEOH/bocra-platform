import SectionHeader from '../components/SectionHeader';
import { tenderCards } from '../data/mockData';

export default function NewsPage({ mode }) {
  if (mode === 'tenders') {
    return (
      <section className="section page-shell">
        <div className="container">
          <SectionHeader
            eyebrow="Tenders"
            title="Tender and procurement space"
            text="A clearer place for public procurement information, deadlines and downloadable submission requirements."
          />
          <div className="cards-grid cards-grid--3">
            {tenderCards.map((item) => (
              <article key={item.title} className="card">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section page-shell"><div className="container"><SectionHeader eyebrow="News" title="Public updates" text="This space can host notices, media updates and public communication later." /></div></section>
  );
}

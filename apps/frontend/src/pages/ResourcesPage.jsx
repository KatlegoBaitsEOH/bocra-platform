import SectionHeader from '../components/SectionHeader';
import { resourceCards } from '../data/mockData';

export default function ResourcesPage() {
  return (
    <section className="section page-shell">
      <div className="container">
        <SectionHeader
          eyebrow="Documents"
          title="Customer downloads and public reference documents"
          text="A clean document center ready for backend-powered downloads, versioning, and searchable categories."
        />
        <div className="cards-grid cards-grid--4">
          {resourceCards.map((item) => (
            <article key={item.title} className="card resource-card">
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <button type="button" className="btn btn--secondary">Download preview</button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

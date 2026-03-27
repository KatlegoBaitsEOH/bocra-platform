import SectionHeader from './SectionHeader';

export default function ResourcesSection({ resources }) {
  return (
    <section className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Resources"
          title="Everything official in one library"
          text="Acts, forms, guides, mandates, tender notices and public documents should be easy to find in one trusted place."
        />
        <div className="cards-grid cards-grid--4">
          {resources?.length ? resources.map((resource) => (
            <article key={resource} className="card resource-card">
              <h3>{resource}</h3>
              <p>Open the latest documents and guidance.</p>
            </article>
          )) : <article className="card state-card"><h3>Document library coming soon</h3><p>This area is ready for downloadable BOCRA forms, public notices and official publications.</p></article>}
        </div>
      </div>
    </section>
  );
}

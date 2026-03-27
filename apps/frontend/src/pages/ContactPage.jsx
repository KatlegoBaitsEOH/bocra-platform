import { Link } from 'react-router-dom';
import ContactPanel from '../components/ContactPanel';
import SectionHeader from '../components/SectionHeader';

export default function ContactPage() {
  return (
    <>
      <section className="page-hero page-hero--contact">
        <div className="container">
          <SectionHeader
            eyebrow="Contact"
            title="Complaints, enquiries and public support"
            text="General enquiries stay public here, while formal complaints are submitted and tracked through secure signed-in accounts."
          />
          <div className="page-hero__actions">
            <Link to="/complaints" className="button button--primary">Go to complaints portal</Link>
            <Link to="/auth/login" className="button button--secondary">Sign in</Link>
          </div>
        </div>
      </section>
      <ContactPanel />
    </>
  );
}

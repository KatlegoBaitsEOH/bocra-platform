import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import QuickActions from '../components/QuickActions';
import NoticesStrip from '../components/NoticesStrip';
import StatsStrip from '../components/StatsStrip';
import FAQSection from '../components/FAQSection';
import { faq, notices, quickLinks, services, stats } from '../data/mockData';
import { siteImages } from '../assets/siteImages';

const sectorCards = [
  {
    title: 'Internet policies & telecommunications',
    text: 'Search regulations, quality monitoring, access information and licensing pathways from one calmer sector page.',
    bullets: ['Access and policy guidance', 'Quality monitoring', 'Operator-facing information'],
    accent: 'blue',
    image: siteImages.fiberClassic,
  },
  {
    title: 'Broadcasting',
    text: 'Give citizens and operators cleaner access to broadcasting services, applications, notices and guidance.',
    bullets: ['Application pathways', 'Public notices', 'Sector guidance'],
    accent: 'green',
    image: siteImages.telecomTower,
  },
  {
    title: 'Postal',
    text: 'Make postal information easier to find and reduce the back-and-forth around forms, requirements and status checks.',
    bullets: ['Postal regulation', 'Submission guidance', 'Service accountability'],
    accent: 'pink',
    image: siteImages.networkLines,
  },
];

const innovationCards = [
  {
    title: 'Digital licence wallet',
    text: 'Approved licences can live in a secure digital wallet with QR-based verification and renewal reminders.',
    image: siteImages.fiberDetail,
  },
  {
    title: 'Offline mode for rural areas',
    text: 'Users can save application or complaint drafts locally and sync them when they reconnect.',
    image: siteImages.heroWave,
  },
  {
    title: 'Role-based automation',
    text: 'Customers, operators and administrators each see the right actions without cluttering the public navigation.',
    image: siteImages.meshGlow,
  },
];

export default function HomePage() {
  return (
    <>
      <Hero />
      <QuickActions items={quickLinks} />
      <NoticesStrip notices={notices} />

      <section className="section revamp-section">
        <div className="container">
          <div className="section-header section-header--wide">
            <span className="eyebrow">Revamp direction</span>
            <h2>Built around the real BOCRA service challenge</h2>
            <p>
              The redesign focuses on simpler navigation, better search, cleaner service pathways, account-based workflows,
              and a structure that can later connect to BOCRA systems without changing the whole public experience again.
            </p>
          </div>

          <div className="revamp-sector-grid">
            {sectorCards.map((card) => (
              <article
                key={card.title}
                className="revamp-sector-card overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm"
              >
                <div
                  className="min-h-[220px]"
                  style={{
                    backgroundImage: `linear-gradient(180deg, rgba(4, 16, 39, 0.10), rgba(4, 16, 39, 0.78)), url(${card.image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                  }}
                />
                <div className="p-6">
                  <h3 className="text-slate-900">{card.title}</h3>
                  <p className="mt-3 text-slate-600">{card.text}</p>

                  <ul className="mt-5 space-y-3 list-none p-0 m-0">
                    {card.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-3 text-slate-700"
                      >
                        <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-sky-500" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div
          className="container account-cta-card account-cta-card--hero rounded-[32px] overflow-hidden"
          style={{
            backgroundImage: `linear-gradient(115deg, rgba(4, 11, 28, 0.92), rgba(9, 35, 75, 0.85)), url(${siteImages.fiberClose})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <div>
            <span className="eyebrow eyebrow--light">Account-first services</span>
            <h2 className="text-white">Create an account to connect with BOCRA</h2>
            <p className="text-white/80">
              Public visitors can browse the site, search services and understand the process. To apply for a licence,
              store a digital licence, submit a complaint or track progress, users create an account and continue securely.
            </p>
          </div>
          <div className="account-cta-card__actions">
            <Link to="/auth/register" className="btn btn--primary">Create account</Link>
            <Link to="/auth/login" className="btn btn--secondary btn--glass">Sign in</Link>
          </div>
        </div>
      </section>



      <section className="section">
        <div className="container">
          <div className="section-header section-header--wide">
            <span className="eyebrow">Innovation layer</span>
            <h2>Features that make the concept practical</h2>
            <p>
              These additions do not just make the website look modern. They reduce manual work, improve inclusivity,
              and make the product feel practical enough for real public deployment.
            </p>
          </div>

          <div className="innovation-grid">
            {innovationCards.map((card) => (
              <article
                key={card.title}
                className="innovation-card innovation-card--image relative overflow-hidden rounded-[28px] border border-white/10 shadow-xl"
                style={{
                  backgroundImage: `linear-gradient(180deg, rgba(7, 18, 39, 0.28), rgba(7, 18, 39, 0.88)), url(${card.image})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                }}
              >
                <div className="relative z-10">
                  <h3 className="text-white">{card.title}</h3>
                  <p className="text-white/80">{card.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <StatsStrip stats={stats} />
      <FAQSection items={faq} />
    </>
  );
}
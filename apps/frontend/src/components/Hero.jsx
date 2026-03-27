import { Link } from 'react-router-dom';
import logo from '../assets/bocra-logo.png';
import { siteImages } from '../assets/siteImages';

const journeySteps = [
  'Search services instantly',
  'Create an account to apply or complain',
  'Track updates in one secure place',
  'Verify licences through QR and wallet access',
];

const proofPoints = [
  'Citizens can browse first and sign in only when a protected task begins.',
  'Administrators see a separate dashboard without crowding the public navigation.',
  'The same frontend can later connect to BOCRA systems for verification, forms and analytics.',
];

export default function Hero() {
  return (
    <section
      className="hero hero--bocra-theme hero--revamp hero--immersive hero--locked-theme relative overflow-hidden"
      style={{
        backgroundImage: `
          linear-gradient(115deg, rgba(2, 6, 23, 0.82), rgba(3, 10, 28, 0.86), rgba(2, 6, 23, 0.92)),
          url(${siteImages.heroWave})
        `,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div className="container hero__grid hero__grid--revamp relative z-10">
        <div className="hero__copy hero__copy--revamp">
          <img src={logo} alt="BOCRA" className="hero__corner-logo" />

          <span className="eyebrow eyebrow--light !text-white/90">
            Botswana Communications Regulatory Authority
          </span>

          <h2 className="!text-white/90">
            Smarter public services for Botswana’s communications future.
          </h2>

          <p className="hero__lead hero__lead--light !text-white/80">
            A modern BOCRA platform for licensing, complaints, public information and predictive administration — designed to look professional now and connect cleanly to the backend later.
          </p>

          <div className="hero__actions">
            <Link className="btn btn--primary" to="/auth/register">
              Create an account
            </Link>
            <Link className="btn btn--secondary btn--glass !text-white !border-white/30 hover:!bg-white/10" to="/auth/login">
              Sign in
            </Link>
          </div>

          <div className="hero__microcopy hero__microcopy--light !text-white/75">
            <span>Customer and admin sign-in</span>
            <span>Smart keyword search</span>
            <span>Complaint and licence flows</span>
          </div>
        </div>

        <div className="hero__panel hero__panel--revamp">
          <div
            className="hero-showcase hero-showcase--image rounded-[32px] border border-white/15 bg-white/10 backdrop-blur-xl shadow-2xl"
            style={{
              backgroundImage: `
                linear-gradient(180deg, rgba(2, 6, 23, 0.42), rgba(2, 6, 23, 0.88)),
                url(${siteImages.fiberDetail})
              `,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          >
            <div className="hero-showcase__header">
              <span className="hero-showcase__badge !bg-sky-500/20 !text-sky-200 border border-sky-300/20">
                Competition-ready flow
              </span>

              <h3 className="!text-white">One portal, fewer manual steps</h3>
            </div>

            <div className="hero-showcase__steps">
              {journeySteps.map((step, index) => (
                <div
                  key={step}
                  className="hero-showcase__step !bg-white/95 !border !border-white/60 !shadow-lg"
                >
                  <span className="hero-showcase__index !bg-rose-50 !text-rose-700">
                    0{index + 1}
                  </span>
                  <p className="!text-slate-700">{step}</p>
                </div>
              ))}
            </div>

            <div className="hero-showcase__footer">
              <div className="!bg-white/10 !border !border-white/10 rounded-2xl p-4">
                <strong className="!text-white block">Digital licence wallet</strong>
                <span className="!text-white/75">
                  Store approved licences and verify with QR code.
                </span>
              </div>

              <div className="!bg-white/10 !border !border-white/10 rounded-2xl p-4">
                <strong className="!text-white block">Offline mode support</strong>
                <span className="!text-white/75">
                  Save drafts locally in low-connectivity areas and sync later.
                </span>
              </div>
            </div>

            <div className="hero-showcase__proof !bg-slate-950/35 !border !border-white/10 rounded-2xl p-4 mt-4">
              <span className="hero-showcase__proof-label !text-sky-200">
                Why it stands out
              </span>

              <ul className="hero-showcase__proof-list !text-white/80">
                {proofPoints.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
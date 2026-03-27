import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { site } from '../config/site';

const iconPaths = {
  facebook:
    'M22 12.073C22 6.503 17.523 2 12 2S2 6.503 2 12.073c0 5.032 3.657 9.204 8.438 9.927v-7.03H7.898v-2.897h2.54V9.845c0-2.522 1.492-3.914 3.777-3.914 1.094 0 2.238.196 2.238.196v2.476h-1.26c-1.242 0-1.63.773-1.63 1.566v1.88h2.773l-.443 2.897h-2.33V22c4.78-.723 8.437-4.895 8.437-9.927Z',
  linkedin:
    'M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19ZM8.339 18.339V9.83H5.509v8.509h2.83ZM6.924 8.67a1.644 1.644 0 1 0 0-3.288 1.644 1.644 0 0 0 0 3.288ZM18.339 18.339v-4.64c0-2.485-1.325-3.64-3.093-3.64-1.427 0-2.065.784-2.422 1.334V9.83H9.995c.038 1.034 0 8.509 0 8.509h2.829V13.59c0-.254.018-.509.093-.69.206-.508.676-1.034 1.466-1.034 1.034 0 1.447.78 1.447 1.923v4.55h2.509Z',
  youtube:
    'M21.582 7.197a2.506 2.506 0 0 0-1.762-1.773C18.237 5 12 5 12 5s-6.236 0-7.819.424A2.506 2.506 0 0 0 2.42 7.197C2 8.79 2 12.114 2 12.114s0 3.325.419 4.917a2.506 2.506 0 0 0 1.762 1.773C5.764 19.228 12 19.228 12 19.228s6.237 0 7.82-.424a2.506 2.506 0 0 0 1.762-1.773C22 15.439 22 12.114 22 12.114s0-3.325-.418-4.917ZM9.955 15.018V9.21l5.091 2.904-5.091 2.904Z',
  flickr:
    'M7.5 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm9 0a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z',
};

const footerLinks = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/licensing', label: 'Licences' },
  { to: '/complaints', label: 'Complaints' },
  { to: '/contact', label: 'Contact' },
];

export default function Footer() {
  const [activeIcon, setActiveIcon] = useState(null);

  return (
    <footer className="footer footer--plain">
      <div className="container footer__shell">
        <div className="footer__grid footer__grid--plain">
          <div>
            <h3 className="footer__heading">Connect with BOCRA</h3>
            <div className="footer__social-row">
              {site.socialLinks.map((link) => {
                const isActive = activeIcon === link.label;
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={link.label}
                    title={link.label}
                    onClick={() => {
                      setActiveIcon(link.label);
                      window.setTimeout(() => setActiveIcon(null), 420);
                    }}
                    className={`social-icon-button ${isActive ? 'social-icon-button--active' : ''}`}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="social-icon-button__icon">
                      <path d={iconPaths[link.icon]} fill="currentColor" />
                    </svg>
                  </a>
                );
              })}
            </div>
            <p className="footer__description">
              Public service experience designed for clarity, trust, accessibility and a calmer citizen journey.
            </p>
          </div>

          <div>
            <h3 className="footer__heading">Quick links</h3>
            <div className="footer__links">
              {footerLinks.map((item) => (
                <NavLink key={item.to} to={item.to} className="footer__link">
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>

          <div>
            <h3 className="footer__heading">BOCRA address</h3>
            <div className="footer__address">
              <p>{site.address.line1}</p>
              <p>{site.address.line2}</p>
              <p>{site.address.city}</p>
              <p>{site.address.phone}</p>
              <p>{site.address.email}</p>
            </div>
          </div>
        </div>

        <div className="footer__copyright">
          © 2026 {site.teamName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

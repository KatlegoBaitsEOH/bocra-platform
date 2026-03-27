import { NavLink } from 'react-router-dom';
import logo from '../assets/bocra-logo.png';
import { site } from '../config/site';
import ThemeToggle from './ThemeToggle';
import SmartSearch from './search/SmartSearch';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/licensing', label: 'Licences' },
  { to: '/complaints', label: 'Complaints' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  return (
    <header className="navbar navbar--plain">
      <div className="container navbar__shell navbar__shell--revamp">
        <NavLink to="/" className="brand brand--large">
          <img src={logo} alt="BOCRA logo" className="brand__logo-image brand__logo-image--compact" />
          <div className="brand__copy">
            <h1 className="brand__title">{site.fullName}</h1>
            <p className="brand__tagline">Consumer-ready digital services</p>
          </div>
        </NavLink>

        <div className="navbar__middle">
          <nav aria-label="Primary navigation" className="navbar__nav">
            <div className="navbar__links navbar__links--singleline">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active' : ''}`}
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </nav>
          <div className="navbar__searchrow" aria-label="Search and display controls">
            <SmartSearch />
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}

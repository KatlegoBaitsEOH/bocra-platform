import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { quickLinks, services, faq, downloads } from '../../data/mockData';

const baseIndex = [
  { title: 'Home', text: 'Overview of the BOCRA digital platform.', link: '/', tags: ['portal', 'home'] },
  { title: 'About & mandate', text: 'Organisation background, mandate and public profile.', link: '/about', tags: ['mandate', 'about'] },
  { title: 'Services', text: 'Regulatory services, consumer support and guidance.', link: '/services', tags: ['services', 'support'] },
  { title: 'Documents and downloads', text: 'Download forms, guides, frameworks and customer documents.', link: '/resources', tags: ['documents', 'downloads', 'forms'] },
  { title: 'Tenders', text: 'View public tenders and procurement notices.', link: '/tenders', tags: ['tenders', 'procurement'] },
  { title: 'Register BW', text: 'Access external connected registration and business service pathways.', link: '/register-bw', tags: ['register bw', 'register'] },
  { title: 'Licence Verification', text: 'Check licence validity, QR verification and wallet access.', link: '/licensing', tags: ['licence', 'license', 'verify', 'wallet'] },
  { title: 'Complaints Portal', text: 'Protected complaint submission and tracking for signed-in users.', link: '/complaints', tags: ['complaints', 'track', 'submit'] },
  { title: 'Complaint Tracking', text: 'Review complaint history and progress timeline.', link: '/complaints/track', tags: ['track', 'history', 'reference'] },
  { title: 'Contact', text: 'General enquiries and contact points.', link: '/contact', tags: ['contact', 'help'] },
  { title: 'Login', text: 'Access your customer or administrator account.', link: '/auth/login', tags: ['login', 'sign in', 'admin', 'customer'] },
  { title: 'Register', text: 'Create a customer account to apply, complain and track requests.', link: '/auth/register', tags: ['create account', 'register'] },
  { title: 'Admin Dashboard', text: 'Protected analytics for BOCRA administrators.', link: '/admin/dashboard', tags: ['admin', 'dashboard', 'analytics'] },
];

const defaultKeywords = ['licence verification', 'complaints', 'digital wallet', 'offline forms', 'documents', 'tenders'];

export default function SmartSearch() {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [keywords, setKeywords] = useState(defaultKeywords);
  const wrapRef = useRef(null);

  const index = useMemo(
    () => [
      ...baseIndex,
      ...quickLinks.map((item) => ({ title: item.title, text: item.text, link: item.link, tags: [item.title.toLowerCase()] })),
      ...services.map((item) => ({ title: item.title, text: item.text, link: item.link || '/services', tags: item.keywords || [] })),
      ...faq.map((item) => ({ title: item.q, text: item.a, link: item.link || '/', tags: item.keywords || [] })),
      ...downloads.map((item) => ({ title: item.title, text: item.text, link: item.link, tags: item.tags || [] })),
    ],
    []
  );


  useEffect(() => {
    const handlePointerDown = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    const handleScroll = () => {
      setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('keydown', handleEscape);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleEscape);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);


  useEffect(() => {
    setOpen(false);
    setQuery('');
  }, [location.pathname]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return index
      .filter((item) => `${item.title} ${item.text} ${(item.tags || []).join(' ')}`.toLowerCase().includes(needle))
      .slice(0, 8);
  }, [index, query]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (results[0]) {
      navigate(results[0].link);
      setOpen(false);
      setQuery('');
    }
  };

  const closeSearch = () => {
    setOpen(false);
    setQuery('');
  };

  return (
    <div className="smart-search-wrap" ref={wrapRef}>
      <form className="smart-search" onSubmit={handleSubmit} role="search">
        <Search size={18} />
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Smart search licences, documents, tenders, complaints..."
          aria-label="Smart site search"
        />
        {query ? (
          <button type="button" className="smart-search__clear" onClick={() => setQuery('')}>
            <X size={16} />
          </button>
        ) : (
          <span className="smart-search__hint">AI</span>
        )}
      </form>

      {open && (
        <div className="smart-search__results" role="dialog" aria-label="Smart search suggestions">

          {!query ? (
            <div className="smart-search__keywords">
              <div className="smart-search__heading-row">
                <p className="smart-search__caption">Popular keywords</p>
                <div className="smart-search__controls">
                  {keywords.length ? (
                    <button type="button" className="smart-search__reset" onClick={() => setKeywords(defaultKeywords)}>
                      Reset
                    </button>
                  ) : null}
                  <button type="button" className="smart-search__dismiss" onClick={closeSearch}>
                    <X size={14} />
                    Close
                  </button>
                </div>
              </div>
              <p className="smart-search__helper">Tap a keyword, press Escape, click outside, or scroll to close and keep browsing.</p>
              <div className="smart-search__chips">
                {keywords.length ? keywords.map((keyword) => (
                  <div key={keyword} className="smart-search__chipwrap">
                    <button
                      type="button"
                      className="smart-search__chip"
                      onClick={() => {
                        setQuery(keyword);
                      }}
                    >
                      {keyword}
                    </button>
                    <button
                      type="button"
                      className="smart-search__chipremove"
                      aria-label={`Remove ${keyword}`}
                      onClick={() => setKeywords((current) => current.filter((item) => item !== keyword))}
                    >
                      <X size={12} />
                    </button>
                  </div>
                )) : <p className="smart-search__emptykeywords">No saved keywords right now. Use Reset to bring them back.</p>}
              </div>
            </div>
          ) : results.length ? (
            results.map((item) => (
              <Link
                key={`${item.link}-${item.title}`}
                to={item.link}
                className="smart-search__item"
                onClick={() => {
                  setOpen(false);
                  setQuery('');
                }}
              >
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </Link>
            ))
          ) : (
            <div className="smart-search__empty">No direct match yet. Try “documents”, “tenders”, “complaints”, “wallet”, “verify”, or “register bw”.</div>
          )}
        </div>
      )}
    </div>
  );
}

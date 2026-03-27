# BOCRA Frontend Revamp (High-level CSS)

This package contains the latest BOCRA frontend revamp using regular CSS, React, and Vite.

## Key changes in this version
- smarter search bar inside the main navigation
- darker maroon utility bar
- clearer account-first service flow
- public browsing with gated licence and complaint actions
- digital licence wallet concept
- offline draft support concept for lower-connectivity areas
- cleaner complaints workspace actions
- admin dashboard remains protected and separated from public navigation
- footer with social icons, address, and CyberSpiders 2026 copyright

## Run locally
```bash
npm install
node node_modules/vite/bin/vite.js dev
```

## Production build
```bash
npm install
node node_modules/vite/bin/vite.js build
```

## Demo accounts
- Citizen: `kbaitsh14@gmail.com` / `Admin@BOCRA2026!`
- Admin: `admin@bocra.co.bw` / `Admin@BOCRA2026!`

## Main routes
- `/` home
- `/services`
- `/licensing`
- `/complaints`
- `/auth/login`
- `/auth/register`
- `/complaints/track`
- `/admin/dashboard`

## Notes
- This version is frontend-ready and uses mock fallbacks where a real backend is not yet connected.
- Complaint submission and tracking are structured for later API integration.
- The digital wallet and offline mode are represented in the UI and can be connected to real backend logic later.

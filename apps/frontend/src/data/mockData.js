export const quickLinks = [
  { title: 'Verify a licence', text: 'Check licence validity, status and QR-linked digital wallet access.', link: '/licensing', tone: 'blue' },
  { title: 'Documents & downloads', text: 'Open forms, frameworks, guides and customer documents in one place.', link: '/resources', tone: 'green' },
  { title: 'Protected complaints', text: 'Users must sign in before filing or tracking any complaint.', link: '/complaints', tone: 'pink' },
  { title: 'Admin analytics', text: 'Protected dashboard access for BOCRA teams and administrators.', link: '/auth/login', tone: 'gold' },
];

export const notices = [
  'Citizens can browse information publicly, but complaint handling and licence applications are protected by role-based access.',
  'Digital licence wallet and QR verification reduce lost documents and make verification faster.',
  'Offline draft saving helps citizens in lower-connectivity areas start forms and sync later.',
];

export const services = [
  {
    title: 'Internet Policies & Telecommunications',
    text: 'Policies, standards, access pathways, quality monitoring and service guidance in one modern sector view.',
    link: '/services',
    keywords: ['internet', 'telecommunications', 'qos', 'policy'],
  },
  {
    title: 'Broadcasting Services',
    text: 'Broadcasting applications, type approvals, sector guidance and compliance information.',
    link: '/services',
    keywords: ['broadcasting', 'media'],
  },
  {
    title: 'Postal Services',
    text: 'Postal regulation, operator information, submissions and public service guidance.',
    link: '/services',
    keywords: ['postal', 'mail'],
  },
  {
    title: 'Digital Licence Wallet',
    text: 'Store approved licences digitally with QR verification and renewal reminders.',
    link: '/licensing',
    keywords: ['wallet', 'qr', 'licence'],
  },
  {
    title: 'Documents & Downloads',
    text: 'Access downloadable forms, frameworks, guidance notes and customer reference documents.',
    link: '/resources',
    keywords: ['documents', 'download', 'forms'],
  },
  {
    title: 'Tenders & Notices',
    text: 'View tender opportunities, procurement notices and public announcements in a cleaner space.',
    link: '/tenders',
    keywords: ['tenders', 'procurement', 'notices'],
  },
  {
    title: 'Mandate & Public Information',
    text: 'Understand BOCRA’s mandate, public responsibilities and core regulatory role.',
    link: '/mandate',
    keywords: ['mandate', 'about', 'public'],
  },
  {
    title: 'Register BW Integration',
    text: 'Route users toward connected business registration pathways where relevant.',
    link: '/register-bw',
    keywords: ['register bw', 'business'],
  },
  {
    title: 'Offline Form Support',
    text: 'Draft forms offline and sync when connectivity returns for more inclusive access.',
    link: '/services',
    keywords: ['offline', 'rural', 'sync'],
  },
];

export const downloads = [
  { title: 'Customer complaint guide', text: 'Step-by-step guide for filing and tracking complaints.', link: '/resources', tags: ['complaint guide', 'consumer'] },
  { title: 'Licensing requirements pack', text: 'Eligibility, categories and document checklist for licence applications.', link: '/licensing', tags: ['licensing', 'requirements'] },
  { title: 'Tender notices', text: 'Current tender and procurement notice area.', link: '/tenders', tags: ['tenders', 'procurement'] },
  { title: 'BOCRA mandate overview', text: 'Public summary of BOCRA responsibilities and service role.', link: '/mandate', tags: ['mandate', 'about'] },
  { title: 'Register BW pathway', text: 'Connected route for registration-related user journeys.', link: '/register-bw', tags: ['register bw', 'register'] },
];

export const resourceCards = [
  { title: 'Application forms', text: 'Download current public forms for regulatory services and applications.' },
  { title: 'Customer guides', text: 'Readable guidance for applications, complaints and verification tasks.' },
  { title: 'Policy frameworks', text: 'Download frameworks, draft documents and public reference materials.' },
  { title: 'Verification templates', text: 'Useful downloadable references for validation and licence support.' },
];

export const tenderCards = [
  { title: 'Open tender notices', text: 'Current procurement and tender opportunities can be listed here.' },
  { title: 'Submission guidance', text: 'Explain required documents, deadlines and submission standards.' },
  { title: 'Award transparency', text: 'Show published updates, outcomes and process transparency later.' },
];

export const faq = [
  {
    q: 'Do I need an account before I can apply for a licence or submit a complaint?',
    a: 'Yes. Visitors can explore information publicly, but applications and complaint submissions require an account so requests stay linked to the correct user and can be tracked securely.',
    link: '/auth/register',
    keywords: ['account', 'apply', 'complaint'],
  },
  {
    q: 'What is the digital licence wallet?',
    a: 'The digital licence wallet is a secure area where approved licences can be stored digitally, verified through a QR code, and supported with renewal reminders later.',
    link: '/licensing',
    keywords: ['wallet', 'qr', 'licence'],
  },
  {
    q: 'Can I still start a form when my internet connection is poor?',
    a: 'Yes. The frontend has been designed for offline draft support so users in lower-connectivity areas can start a form and sync it later when they reconnect.',
    link: '/services',
    keywords: ['offline', 'rural', 'draft'],
  },
];

export const aboutSlides = [
  {
    kicker: 'Problem statement',
    heading: 'Limited usability and fragmented services',
    body:
      'The redesign responds to limited usability, weak search and fragmented public journeys by bringing service discovery, account access and task progress into one calmer interface.',
  },
  {
    kicker: 'Opportunity',
    heading: 'Practical automation that can integrate later',
    body:
      'The frontend is structured so existing BOCRA systems can later power verification, submissions, analytics and notifications without redesigning the public experience again.',
  },
  {
    kicker: 'Inclusion',
    heading: 'Designed for citizens, operators and administrators',
    body:
      'The new journey supports public visitors, customer accounts, and administrator dashboards while keeping role-based access clear and less cluttered.',
  },
  {
    kicker: 'Innovation',
    heading: 'Digital wallet and offline-first thinking',
    body:
      'The concept adds a digital licence wallet, QR verification and offline draft saving to solve practical challenges that matter in real Botswana use cases.',
  },
];

export const stats = [
  { value: '3', label: 'Primary user roles' },
  { value: 'QR', label: 'Licence verification support' },
  { value: 'Offline', label: 'Draft save mode' },
  { value: '1', label: 'Unified account flow' },
];

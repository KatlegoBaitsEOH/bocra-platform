# BOCRA Platform

A web platform for the Botswana Communications Regulatory Authority (BOCRA) built with React 18, Vite, and Supabase.

## Features

- **Licence verification** — public search by licence number or entity name
- **Licence applications** — citizens apply online; admin reviews and approves or rejects
- **Complaints portal** — citizens submit and track complaints with real-time status updates
- **Admin dashboard** — manage complaints, licence applications, analytics, and content
- **Authentication** — JWT-based login and registration with role-based access (Admin, Citizen, Operator)
- **Digital licence wallet** — QR-ready licence passes for approved licences

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm v9 or later
- A [Supabase](https://supabase.com/) project (free tier is sufficient)

---

## 1. Clone the repository

```bash
git clone <repository-url>
cd BOCRA-platform
```

---

## 2. Install dependencies

```bash
npm install
npm run install:all
```

---

## 3. Configure environment variables

Copy the example environment file:

```bash
cp apps/frontend/.env.example apps/frontend/.env
```

Open `apps/frontend/.env` and fill in your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

To find these values:
1. Go to [supabase.com](https://supabase.com/) and open your project
2. Navigate to **Project Settings → API**
3. Copy the **Project URL** → `VITE_SUPABASE_URL`
4. Copy the **Publishable (anon) key** → `VITE_SUPABASE_ANON_KEY`

> Do not use the secret key — only the publishable/anon key is safe to use in the browser.

---

## 4. Set up the Supabase database

Open the **SQL Editor** in your Supabase dashboard and run the following scripts in order.

### 4a. Core tables, triggers, and RLS

```sql
-- Link users table to auth.users
ALTER TABLE public.users
  ADD CONSTRAINT users_id_fkey
  FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Auto-create user profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE user_role text;
BEGIN
  user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'CITIZEN');
  IF user_role NOT IN ('ADMIN','CITIZEN','OPERATOR') THEN user_role := 'CITIZEN'; END IF;
  INSERT INTO public.users (id, name, email, role, password_hash)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email,
    user_role::public.user_role,
    ''
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE handle_new_user();

-- Complaint timeline table
CREATE TABLE IF NOT EXISTS public.complaint_timeline (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id uuid NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  label        text NOT NULL,
  event_date   timestamptz NOT NULL DEFAULT now()
);

-- Licenses table (for public verification)
CREATE TABLE IF NOT EXISTS public.licenses (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  license_no       text NOT NULL UNIQUE,
  client_name      text NOT NULL,
  license_type     text NOT NULL,
  application_date date,
  expiration_date  date,
  status           text NOT NULL DEFAULT 'Pending',
  created_at       timestamptz NOT NULL DEFAULT now()
);

-- Auto reference numbers for complaints
CREATE SEQUENCE IF NOT EXISTS complaint_seq START 1;

CREATE OR REPLACE FUNCTION generate_complaint_reference()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.reference_number IS NULL OR NEW.reference_number = '' THEN
    NEW.reference_number := 'CMP-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('complaint_seq')::text, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_complaint_reference ON public.complaints;
CREATE TRIGGER set_complaint_reference
  BEFORE INSERT ON public.complaints
  FOR EACH ROW EXECUTE PROCEDURE generate_complaint_reference();

-- Auto first timeline entry on complaint creation
CREATE OR REPLACE FUNCTION auto_complaint_timeline()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.complaint_timeline (complaint_id, label, event_date)
  VALUES (NEW.id, 'Complaint submitted', NEW.created_at);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS complaint_auto_timeline ON public.complaints;
CREATE TRIGGER complaint_auto_timeline
  AFTER INSERT ON public.complaints
  FOR EACH ROW EXECUTE PROCEDURE auto_complaint_timeline();

-- Auto reference numbers for licence applications
CREATE SEQUENCE IF NOT EXISTS license_application_seq START 1;

CREATE OR REPLACE FUNCTION generate_license_application_reference()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.reference_number IS NULL OR NEW.reference_number = '' THEN
    NEW.reference_number := 'LA-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('license_application_seq')::text, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_license_application_reference ON public.license_applications;
CREATE TRIGGER set_license_application_reference
  BEFORE INSERT ON public.license_applications
  FOR EACH ROW EXECUTE PROCEDURE generate_license_application_reference();

-- Role helper for RLS
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

-- Foreign key: licence applications → users
ALTER TABLE public.license_applications
  ADD CONSTRAINT license_applications_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;
```

### 4b. Row Level Security (RLS)

```sql
ALTER TABLE public.users                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_timeline   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notices              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.about_slides         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_enquiries    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.license_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.licenses             ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users: read"       ON public.users FOR SELECT USING (id = auth.uid() OR get_my_role() = 'ADMIN');
CREATE POLICY "users: own update" ON public.users FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE POLICY "complaints: read"         ON public.complaints FOR SELECT USING (user_id = auth.uid() OR get_my_role() = 'ADMIN');
CREATE POLICY "complaints: insert"       ON public.complaints FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "complaints: admin update" ON public.complaints FOR UPDATE USING (get_my_role() = 'ADMIN');

CREATE POLICY "timeline: read"         ON public.complaint_timeline FOR SELECT USING (EXISTS (SELECT 1 FROM public.complaints c WHERE c.id = complaint_id AND (c.user_id = auth.uid() OR get_my_role() = 'ADMIN')));
CREATE POLICY "timeline: admin insert" ON public.complaint_timeline FOR INSERT WITH CHECK (get_my_role() = 'ADMIN');

CREATE POLICY "notices: public read"     ON public.notices     FOR SELECT USING (true);
CREATE POLICY "services: public read"    ON public.services    FOR SELECT USING (true);
CREATE POLICY "about_slides: public read" ON public.about_slides FOR SELECT USING (true);
CREATE POLICY "licenses: public read"    ON public.licenses    FOR SELECT USING (true);
CREATE POLICY "contact: insert"          ON public.contact_enquiries FOR INSERT WITH CHECK (true);
CREATE POLICY "contact: admin read"      ON public.contact_enquiries FOR SELECT USING (get_my_role() = 'ADMIN');

CREATE POLICY "license_apps: read"         ON public.license_applications FOR SELECT USING (user_id = auth.uid() OR get_my_role() = 'ADMIN');
CREATE POLICY "license_apps: insert"       ON public.license_applications FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "license_apps: admin update" ON public.license_applications FOR UPDATE USING (get_my_role() = 'ADMIN');
```

---

## 5. Create the admin account

1. In your Supabase dashboard go to **Authentication → Users → Add user**
2. Create a user with your admin email (e.g. `admin@bocra.co.bw`) and a strong password
3. Run this SQL to grant the Admin role:

```sql
UPDATE public.users SET role = 'ADMIN' WHERE email = 'admin@bocra.co.bw';
```

---

## 6. Run the development server

```bash
npm run dev
```

The app will be available at [http://localhost:5173](http://localhost:5173).

---

## 7. Build for production

```bash
npm run build
```

The compiled output is placed in `apps/frontend/dist/`. Deploy that folder to any static host (Netlify, Vercel, Cloudflare Pages, etc.).

To preview the production build locally:

```bash
npm run preview
```

---

## Project structure

```
BOCRA-platform/
├── apps/
│   └── frontend/
│       ├── public/              # Static assets and seed data JSON
│       ├── src/
│       │   ├── api/
│       │   │   └── endpoints.js # All Supabase queries (auth, complaints, licensing, admin)
│       │   ├── components/      # Shared UI components
│       │   ├── context/
│       │   │   └── AuthContext.jsx
│       │   ├── layouts/         # MainLayout (navbar + footer)
│       │   ├── lib/
│       │   │   └── supabase.js  # Supabase client singleton
│       │   ├── pages/
│       │   │   ├── admin/       # AdminDashboardPage, AdminComplaintsPage, AdminLicenseApplicationsPage
│       │   │   ├── auth/        # LoginPage, RegisterPage
│       │   │   ├── complaints/  # ComplaintsPortalPage, ComplaintHistoryPage
│       │   │   └── ...          # LicensingPage, LicenseApplyPage, HomePage, etc.
│       │   └── App.jsx
│       ├── .env.example
│       └── vite.config.js
└── package.json                 # npm workspace root
```

---

## User roles

| Role | Access |
|---|---|
| **CITIZEN** | Submit and track complaints, apply for licences |
| **OPERATOR** | Same as Citizen with operator banner |
| **ADMIN** | Full access — manage complaints, review licence applications, view dashboard |

---

## Tech stack

| Technology | Purpose |
|---|---|
| React 18 + Vite | Frontend framework and build tool |
| React Router 6 | Client-side routing |
| Supabase | PostgreSQL database, Auth, Realtime, Row Level Security |
| ECharts / Recharts | Admin dashboard charts |
| Lucide React | Icons |

# Nexora Private Limited — Internship Careers Platform

Modern internship hiring site and Express + Supabase backend for **Nexora Private Limited**, covering five technical tracks (`NX-01` Web Development, `NX-02` Data Science, `NX-03` AI & ML, `NX-04` Machine Learning Engineering, and `NX-05` Python Development).

## Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript, Zod, Multer, Nodemailer, Helmet, Rate Limiting
- **Database & Storage:** Supabase (PostgreSQL + private Storage bucket for PDF resumes)
- **Admin Console:** Protected `/admin` dashboard for reviewing applicants, updating statuses, adding notes, and downloading resumes

## Quick Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```

Required variables:
- `SUPABASE_URL` — Project URL from Supabase Dashboard → Project Settings → API
- `SUPABASE_SERVICE_ROLE_KEY` — Service role secret key (**server-only**, never expose in frontend code)
- `ADMIN_PASSWORD` — Password for `/admin` reviewer login
- `ADMIN_SESSION_SECRET` — Random string of at least 16 characters used to sign session cookies

Optional SMTP variables (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `CAREERS_NOTIFY_EMAIL`):
- When left blank, confirmation emails are safely logged to the server console in preview mode.

### 3. Run the Supabase database migration
Open **Supabase Dashboard → SQL Editor**, paste the contents of [server/supabase-schema.sql](server/supabase-schema.sql), and run it once. This creates:
- `public.internship_roles` (seeded with `NX-01` through `NX-05`)
- `public.applications` (with indexes, status constraints, and `updated_at` trigger)
- Row Level Security enabled on both tables
- Private `resumes` Storage bucket (`application/pdf`, 5 MB max)

### 4. Start locally
Run both frontend (`:5173`) and backend (`:4000`) together:
```bash
npm run dev:all
```

Or run them separately:
```bash
npm run dev          # Frontend (Vite with /api proxy to :4000)
npm run dev:server   # Backend API (tsx watch)
```

Visit:
- Careers Site: `http://127.0.0.1:5173/`
- Admin Console: `http://127.0.0.1:5173/admin`

### 5. Production build & start
```bash
npm run build   # Builds dist/ (frontend) and dist-server/ (backend)
npm start       # Serves API + built frontend on PORT (default 4000)
```

## API Endpoints

### Public
- `GET /api/health` — Service health and configuration flags
- `GET /api/roles` — Active internship tracks (Supabase with canonical fallback)
- `POST /api/applications` — `multipart/form-data` submission with PDF resume (`%PDF-` magic-byte check, 5 MB max, rate-limited)

### Admin (requires HttpOnly session cookie or `Bearer` token)
- `GET /api/admin/session` — Check session & config status
- `POST /api/admin/login` — Authenticate with `ADMIN_PASSWORD`
- `POST /api/admin/logout` — Clear session cookie
- `GET /api/admin/applications` — List/filter (`?role=`, `?status=`, `?search=`) + summary counts
- `GET /api/admin/applications/:id` — Single applicant detail
- `PATCH /api/admin/applications/:id/status` — Update `status` and/or `reviewerNotes`
- `GET /api/admin/applications/:id/resume` — Stream PDF resume (`?mode=url` returns a 60s signed URL)
- `DELETE /api/admin/applications/:id` — Delete application row and stored PDF

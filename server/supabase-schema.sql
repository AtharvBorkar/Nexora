-- ============================================================
-- Nexora Private Limited — Internship Careers Schema (Supabase)
-- Run this script once in your Supabase Dashboard → SQL Editor
-- ============================================================

-- 1. Internship Tracks Table
create table if not exists public.internship_roles (
  id text primary key,
  title text not null,
  subtitle text not null,
  category text not null,
  duration text not null,
  location text not null,
  commitment text not null,
  stack text[] not null default '{}',
  summary text not null,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Seed the 5 official internship tracks (safe to re-run)
insert into public.internship_roles
  (id, title, subtitle, category, duration, location, commitment, stack, summary, sort_order)
values
  (
    'NX-01',
    'Web Development',
    'Frontend / Full-Stack',
    'Web Dev',
    '3–6 Months',
    'Remote / Hybrid',
    'Part-time or Full-time',
    array['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
    'Build customer-facing interfaces, internal tools, and API endpoints that ship weekly to production.',
    1
  ),
  (
    'NX-02',
    'Data Science',
    'Analytics & Applied Statistics',
    'Data Science',
    '3–6 Months',
    'Remote / Hybrid',
    'Part-time or Full-time',
    array['Python', 'Pandas', 'SQL', 'scikit-learn', 'Jupyter'],
    'Turn raw product and operational datasets into clear analyses, dashboards, and experiments.',
    2
  ),
  (
    'NX-03',
    'AI & ML',
    'Artificial Intelligence & Machine Learning',
    'AI/ML',
    '4–6 Months',
    'Remote / Hybrid',
    'Full-time preferred',
    array['PyTorch', 'Transformers', 'Python', 'Embeddings', 'FastAPI'],
    'Prototype, benchmark, and evaluate practical language, classification, and retrieval models on real data.',
    3
  ),
  (
    'NX-04',
    'Machine Learning Engineering',
    'Training Pipelines & Model Serving',
    'AI/ML',
    '4–6 Months',
    'Remote / Hybrid',
    'Full-time preferred',
    array['Python', 'PyTorch', 'Docker', 'FastAPI', 'CI/CD'],
    'Bridge the gap between notebook experiments and dependable, observable inference services.',
    4
  ),
  (
    'NX-05',
    'Python Development',
    'Backend Services & Automation',
    'Python',
    '3–6 Months',
    'Remote / Hybrid',
    'Part-time or Full-time',
    array['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'pytest'],
    'Write maintainable backend services, data ingestion jobs, and internal automation tooling.',
    5
  )
on conflict (id) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  category = excluded.category,
  duration = excluded.duration,
  location = excluded.location,
  commitment = excluded.commitment,
  stack = excluded.stack,
  summary = excluded.summary,
  sort_order = excluded.sort_order;

-- 2. Applications Table
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique,
  role_id text not null references public.internship_roles(id),
  full_name text not null,
  email text not null,
  github_url text,
  linkedin_url text,
  portfolio_url text,
  availability text not null default 'Full-time (3–6 months)',
  note text,
  resume_path text not null,
  resume_original_name text not null,
  resume_size_bytes integer not null check (resume_size_bytes > 0 and resume_size_bytes <= 5242880),
  status text not null default 'new' check (
    status in ('new', 'reviewing', 'task_sent', 'interview', 'accepted', 'rejected')
  ),
  reviewer_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists applications_role_id_idx on public.applications (role_id);
create index if not exists applications_status_idx on public.applications (status);
create index if not exists applications_created_at_idx on public.applications (created_at desc);

-- Auto-update updated_at on row updates
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_applications_updated_at on public.applications;
create trigger trg_applications_updated_at
  before update on public.applications
  for each row
  execute function public.set_updated_at();

-- 3. Lock down tables via Row Level Security
-- All access goes through the Express backend using SUPABASE_SERVICE_ROLE_KEY.
alter table public.internship_roles enable row level security;
alter table public.applications enable row level security;

-- 4. Private Storage Bucket for PDF Resumes
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 5242880, array['application/pdf'])
on conflict (id) do update set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array['application/pdf'];

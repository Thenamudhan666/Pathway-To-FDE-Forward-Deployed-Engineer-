-- FDE ASCENSION — Complete PostgreSQL / Supabase Database Schema
-- Covers all 18 persistent entities with Row-Level Security (RLS)

create extension if not exists "pgcrypto";

-- 1. Users (extends auth.users in Supabase)
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text not null,
  weekly_study_hours numeric(5,2) not null default 20,
  plan_start_date date not null default current_date,
  graphics_quality text not null default 'high',
  lighting_preset text not null default 'daylight',
  show_blueprint_hints boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Competency Pillars / Wings
create table if not exists public.competency_pillars (
  id text primary key,
  code text not null,
  name text not null,
  kind text not null check (kind in ('core-pillar', 'overlapping-specialization')),
  objective text not null,
  accent_hex text not null
);

-- 3. Domains
create table if not exists public.domains (
  id text primary key,
  pillar_id text not null references public.competency_pillars(id) on delete cascade,
  domain_code text not null,
  name text not null
);

-- 4. Skills
create table if not exists public.skills (
  id text primary key,
  pillar_id text not null references public.competency_pillars(id) on delete cascade,
  domain_id text not null references public.domains(id) on delete cascade,
  category text not null,
  name text not null,
  detailed_explanation text not null,
  why_it_matters text not null,
  recommended_order integer not null,
  estimated_hours numeric(6,2) not null,
  difficulty text not null,
  priority text not null
);

-- 5. Prerequisites
create table if not exists public.skill_prerequisites (
  skill_id text not null references public.skills(id) on delete cascade,
  prerequisite_skill_id text not null references public.skills(id) on delete cascade,
  primary key (skill_id, prerequisite_skill_id)
);

-- 6. User Skill Progress
create table if not exists public.skill_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  skill_id text not null,
  status text not null check (status in ('Not Started', 'Learning', 'Practicing', 'Implemented', 'Production Ready', 'Mastered')),
  proficiency smallint not null check (proficiency between 0 and 5),
  completion_date date,
  evidence_links jsonb not null default '[]'::jsonb,
  github_url text,
  notes text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, skill_id)
);

-- 7. Projects & 8. Project Milestones (User Progress)
create table if not exists public.project_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id text not null,
  status text not null check (status in ('Not Started', 'Planning', 'Development', 'Testing', 'Deployment', 'Production Ready', 'Completed')),
  completed_stages jsonb not null default '[]'::jsonb,
  production_checklist jsonb not null default '{}'::jsonb,
  github_url text not null default '',
  live_url text not null default '',
  notes text not null default '',
  completed_date date,
  updated_at timestamptz not null default now(),
  primary key (user_id, project_id)
);

-- 9. Certifications Progress
create table if not exists public.certification_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  cert_id text not null,
  status text not null check (status in ('Interested', 'Preparing', 'Scheduled', 'Passed', 'Failed', 'Expired')),
  scheduled_date date,
  passed_date date,
  credential_url text,
  confirmed_passed boolean not null default false,
  notes text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, cert_id)
);

-- 10. Learning Resources (catalog reference)
create table if not exists public.learning_resources (
  id text primary key,
  name text not null,
  provider text not null,
  pillar_id text not null,
  resource_type text not null,
  tier smallint not null,
  official_url text not null
);

-- 11. Practical Labs Progress
create table if not exists public.lab_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lab_id text not null,
  completed boolean not null default false,
  checked_items jsonb not null default '[]'::jsonb,
  evidence_url text not null default '',
  time_spent_minutes integer not null default 0,
  notes text not null default '',
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lab_id)
);

-- 12. Interview Questions Progress
create table if not exists public.interview_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null,
  status text not null check (status in ('Not Practiced', 'Practicing', 'Confident', 'Mastered')),
  practice_count integer not null default 0,
  last_practiced_at timestamptz,
  notes text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

-- 13. Weekly Plan Progress
create table if not exists public.weekly_plan_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  week_number smallint not null check (week_number between 1 and 52),
  completed boolean not null default false,
  actual_hours numeric(5,2) not null default 0,
  notes text not null default '',
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, week_number)
);

-- 14. Learning Sessions
create table if not exists public.learning_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_date timestamptz not null default now(),
  wing_id text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  topic text not null,
  skill_id text,
  reflection text not null default ''
);

-- 15. Achievements, 16. Building Components & 17. Construction Milestones Log
create table if not exists public.construction_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  timestamp timestamptz not null default now(),
  type text not null check (type in ('stage', 'component', 'milestone', 'project', 'certification')),
  title text not null,
  description text not null,
  stage smallint,
  wing_id text
);

-- 18. Career Readiness Assessments
create table if not exists public.readiness_assessments (
  user_id uuid not null references auth.users(id) on delete cascade,
  competency_id text not null,
  score smallint not null check (score between 0 and 5),
  evidence_summary text not null default '',
  evidence_links jsonb not null default '[]'::jsonb,
  verified_by_self_audit boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, competency_id)
);

-- Enable RLS on all user-owned tables
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'user_profiles',
    'skill_progress',
    'project_progress',
    'certification_progress',
    'lab_progress',
    'interview_progress',
    'weekly_plan_progress',
    'learning_sessions',
    'construction_events',
    'readiness_assessments'
  ] loop
    execute format('alter table public.%I enable row level security;', tbl);
    execute format(
      'create policy "%I_owner_all" on public.%I for all using (auth.uid() = %s) with check (auth.uid() = %s);',
      tbl,
      tbl,
      case when tbl = 'user_profiles' then 'id' else 'user_id' end,
      case when tbl = 'user_profiles' then 'id' else 'user_id' end
    );
  end loop;
end $$;

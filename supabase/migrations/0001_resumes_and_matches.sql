-- SkillSyncer schema: persists scanned resumes and match results per user.
-- Run this once in your Supabase project's SQL Editor (or via `supabase db push`
-- if you're using the Supabase CLI). Safe to re-run — every statement is
-- idempotent (CREATE TABLE IF NOT EXISTS, DROP POLICY IF EXISTS).

-- 1. Resumes: one row per parsed resume a user has scanned.
create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  filename text not null,
  parsed_content jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.resumes enable row level security;

drop policy if exists "resumes_select_own" on public.resumes;
create policy "resumes_select_own" on public.resumes
  for select using (auth.uid() = user_id);

drop policy if exists "resumes_insert_own" on public.resumes;
create policy "resumes_insert_own" on public.resumes
  for insert with check (auth.uid() = user_id);

drop policy if exists "resumes_delete_own" on public.resumes;
create policy "resumes_delete_own" on public.resumes
  for delete using (auth.uid() = user_id);

-- 2. Matches: one row per resume-vs-job-description analysis.
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  resume_id uuid not null references public.resumes(id) on delete cascade,
  job_description jsonb not null,
  compatibility_score integer not null,
  matched_skills text[] not null default '{}',
  partial_skills text[] not null default '{}',
  missing_skills text[] not null default '{}',
  feedback jsonb not null,
  recommendations text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.matches enable row level security;

drop policy if exists "matches_select_own" on public.matches;
create policy "matches_select_own" on public.matches
  for select using (auth.uid() = user_id);

drop policy if exists "matches_insert_own" on public.matches;
create policy "matches_insert_own" on public.matches
  for insert with check (auth.uid() = user_id);

drop policy if exists "matches_delete_own" on public.matches;
create policy "matches_delete_own" on public.matches
  for delete using (auth.uid() = user_id);

-- Helpful index for loading a user's match history sorted by recency.
create index if not exists matches_user_created_idx
  on public.matches (user_id, created_at desc);

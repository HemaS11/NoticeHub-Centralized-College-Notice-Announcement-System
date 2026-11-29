-- ==============================================================================
-- NOTICEHUB - CENTRALIZED COLLEGE NOTICE & ANNOUNCEMENT SYSTEM
-- Database Schema, Triggers, Row Level Security (RLS), and Storage Policies
-- Lead: Hema (Backend & Authentication Lead)
-- ==============================================================================

-- 1. Enable required extensions
create extension if not exists pgcrypto;

-- ==============================================================================
-- TABLE: public.profiles
-- Linked to auth.users for role-based authorization (staff vs student)
-- ==============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'student' check (role in ('staff', 'student')),
  created_at timestamptz not null default now()
);

-- Enable RLS on profiles
alter table public.profiles enable row level security;

-- ==============================================================================
-- HELPER FUNCTION: public.get_my_role()
-- Checks user role with SECURITY DEFINER to bypass RLS and prevent infinite recursion
-- ==============================================================================
create or replace function public.get_my_role()
returns text
language sql
security definer
set search_path = public
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Clean existing policies on profiles
drop policy if exists "Users can read their own profile" on public.profiles;
drop policy if exists "Users can read own profile" on public.profiles;
drop policy if exists "Staff can view all profiles" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;

-- Create clean, non-recursive policies for profiles
create policy "Users can read own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id or public.get_my_role() = 'staff');

create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

-- Trigger to auto-create profile upon auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  assigned_role text;
  cleaned_name text;
begin
  -- Extract full name or fallback to user part of email
  cleaned_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    split_part(new.email, '@', 1),
    'NoticeHub User'
  );

  -- Extract role passed during signup ('staff' or 'student'), default to 'student'
  assigned_role := case
    when lower(trim(new.raw_user_meta_data ->> 'role')) in ('staff', 'student')
    then lower(trim(new.raw_user_meta_data ->> 'role'))
    else 'student'
  end;

  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    cleaned_name,
    new.email,
    assigned_role
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    email = excluded.email;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ==============================================================================
-- TABLE: public.notices
-- Stores official college notices, circulars, categories, and file attachments
-- ==============================================================================
create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  category text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  attachment_url text,
  attachment_name text,
  created_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for lightning-fast filtered feeds
create index if not exists notices_status_created_at_idx
  on public.notices (status, created_at desc);
create index if not exists notices_created_by_idx
  on public.notices (created_by);
create index if not exists notices_category_idx
  on public.notices (category);

-- Updated_at auto-refresh trigger
create or replace function public.handle_notices_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_notices_updated on public.notices;
create trigger on_notices_updated
  before update on public.notices
  for each row execute function public.handle_notices_updated_at();

-- Enable RLS on notices
alter table public.notices enable row level security;

-- Notices Policies (using non-recursive get_my_role())
drop policy if exists "Students can read published notices and staff can read all notices" on public.notices;
drop policy if exists "Staff can read all notices" on public.notices;
create policy "Staff can read all notices"
  on public.notices for select
  to authenticated
  using (status = 'published' or public.get_my_role() = 'staff');

drop policy if exists "Staff can create notices" on public.notices;
drop policy if exists "Staff can insert notices" on public.notices;
create policy "Staff can insert notices"
  on public.notices for insert
  to authenticated
  with check (public.get_my_role() = 'staff');

drop policy if exists "Staff can update notices" on public.notices;
create policy "Staff can update notices"
  on public.notices for update
  to authenticated
  using (public.get_my_role() = 'staff');

drop policy if exists "Staff can delete notices" on public.notices;
create policy "Staff can delete notices"
  on public.notices for delete
  to authenticated
  using (public.get_my_role() = 'staff');

-- ==============================================================================
-- STORAGE BUCKET: notice-attachments
-- Handles PDF circulars, timetables, and announcement images (up to 10MB)
-- ==============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'notice-attachments',
  'notice-attachments',
  true,
  10485760, -- 10MB
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage Policies:
-- 1. All authenticated users (staff & students) can view/download attachments
drop policy if exists "Authenticated users can read notice attachments" on storage.objects;
create policy "Authenticated users can read notice attachments"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'notice-attachments');

drop policy if exists "Public can view notice attachments" on storage.objects;
create policy "Public can view notice attachments"
  on storage.objects for select
  to public
  using (bucket_id = 'notice-attachments');

-- 2. Only staff can upload notice attachments (using non-recursive get_my_role())
drop policy if exists "Staff can upload notice attachments" on storage.objects;
create policy "Staff can upload notice attachments"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'notice-attachments'
    and public.get_my_role() = 'staff'
  );

-- 3. Only staff can update notice attachments
drop policy if exists "Staff can update notice attachments" on storage.objects;
create policy "Staff can update notice attachments"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'notice-attachments'
    and public.get_my_role() = 'staff'
  );

-- 4. Only staff can delete notice attachments
drop policy if exists "Staff can delete notice attachments" on storage.objects;
create policy "Staff can delete notice attachments"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'notice-attachments'
    and public.get_my_role() = 'staff'
  );

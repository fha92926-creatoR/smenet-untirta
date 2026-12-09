-- =============================================================================
-- SMENET UNTIRTA Student Chapter · Production Schema & RLS Migration
-- Target: Supabase PostgreSQL + Auth + Storage
-- Kapasitas akun tertutup: tepat 40 akun (1 Superadmin, 4 Admin, 35 Staff)
-- Aturan perubahan kredensial: maksimal 3x ubah username/password -> >3x auto-ban
-- =============================================================================

-- 1. Private schema for internal RLS helpers (NOT exposed via Data API)
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- 2. Fixed 40-account admin/staff profiles (separate from public people directory)
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  account_code text not null unique,
  auth_email text not null unique,
  username text not null,
  display_name text not null,
  role text not null check (role in ('superadmin', 'admin', 'staff')),
  status text not null default 'active' check (status in ('active', 'banned')),
  credential_changes_count integer not null default 0 check (credential_changes_count >= 0),
  last_credential_change_at timestamptz,
  banned_at timestamptz,
  banned_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint admin_profiles_username_format check (username ~ '^[a-z0-9._-]{3,32}$')
);

create unique index if not exists idx_admin_profiles_username_lower
  on public.admin_profiles (lower(username));

create index if not exists idx_admin_profiles_role_status
  on public.admin_profiles (role, status);

-- Hard database-level cap: maximum 40 provisioned accounts (1 Superadmin + 4 Admin + 35 Staff)
create or replace function private.enforce_max_40_accounts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  total_count integer;
begin
  select count(*) into total_count from public.admin_profiles;
  if total_count >= 40 then
    raise exception 'Kapasitas akun SMENET terkunci maksimal 40 akun. Pendaftaran akun baru dinonaktifkan.';
  end if;
  new.username := lower(trim(new.username));
  return new;
end;
$$;

drop trigger if exists trg_enforce_max_40_accounts on public.admin_profiles;
create trigger trg_enforce_max_40_accounts
  before insert on public.admin_profiles
  for each row
  execute function private.enforce_max_40_accounts();

-- Internal RLS helper functions (kept in private schema, explicit auth.uid() lookup)
create or replace function private.current_active_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.admin_profiles p
  where p.id = (select auth.uid())
    and p.status = 'active'
  limit 1;
$$;

create or replace function private.is_active_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.current_active_role() in ('superadmin', 'admin', 'staff');
$$;

create or replace function private.is_admin_or_superadmin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.current_active_role() in ('superadmin', 'admin');
$$;

create or replace function private.is_superadmin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.current_active_role() = 'superadmin';
$$;

revoke all on function private.current_active_role() from public;
revoke all on function private.is_active_member() from public;
revoke all on function private.is_admin_or_superadmin() from public;
revoke all on function private.is_superadmin() from public;

grant execute on function private.current_active_role() to authenticated;
grant execute on function private.is_active_member() to authenticated;
grant execute on function private.is_admin_or_superadmin() to authenticated;
grant execute on function private.is_superadmin() to authenticated;

-- 3. Media Assets
create table if not exists public.media_assets (
  id text primary key,
  name text not null,
  storage_path text,
  src text not null,
  alt text not null,
  caption text not null default '',
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  size_bytes integer not null check (size_bytes > 0 and size_bytes <= 2097152),
  width integer,
  height integer,
  is_illustration boolean not null default false,
  is_demo_fixture boolean not null default false,
  uploaded_by uuid references public.admin_profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 4. Events
create table if not exists public.events (
  id text primary key,
  slug text not null unique,
  title text not null,
  category text not null check (category in ('Seminar', 'Workshop', 'Kunjungan Industri', 'Rekrutmen', 'Kompetisi')),
  start_at timestamptz,
  registration_deadline timestamptz,
  location text not null default '',
  description text not null default '',
  documentation_summary text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  poster_media_id text references public.media_assets(id) on delete set null,
  registration_mode text not null default 'info_only' check (registration_mode in ('demo_preview', 'external_url', 'info_only')),
  registration_url text not null default '',
  registration_note text not null default '',
  is_demo_fixture boolean not null default false,
  published_at timestamptz,
  updated_by uuid references public.admin_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_events_status_start on public.events (status, start_at);

-- 5. Publications
create table if not exists public.publications (
  id text primary key,
  slug text not null unique,
  title text not null,
  category text not null check (category in ('Catatan Teknis', 'Liputan Kegiatan', 'Opini & Kajian', 'Pengumuman')),
  author text not null default '',
  excerpt text not null default '',
  content text not null default '',
  cover_media_id text references public.media_assets(id) on delete set null,
  references_list jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  is_demo_fixture boolean not null default false,
  published_at timestamptz,
  updated_by uuid references public.admin_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_publications_status_published on public.publications (status, published_at desc);

-- 6. Public Chapter People, Periods, Departments, Assignments
create table if not exists public.periods (
  id text primary key,
  label text not null,
  year_range text not null,
  is_active boolean not null default false,
  summary text not null default '',
  sort_order integer not null default 1
);

create table if not exists public.departments (
  id text primary key,
  name text not null,
  short_code text not null,
  summary text not null default '',
  focus_areas jsonb not null default '[]'::jsonb,
  sort_order integer not null default 1
);

create table if not exists public.people (
  id text primary key,
  full_name text not null,
  major text not null default '',
  cohort text not null default '',
  short_bio text not null default '',
  is_demo_fixture boolean not null default false
);

create table if not exists public.assignments (
  id text primary key,
  person_id text not null references public.people(id) on delete cascade,
  period_id text not null references public.periods(id) on delete cascade,
  department_id text not null references public.departments(id) on delete cascade,
  role_title text not null,
  is_lead boolean not null default false,
  sort_order integer not null default 1
);

create index if not exists idx_assignments_period on public.assignments (period_id, sort_order);

-- =============================================================================
-- 7. Row Level Security (RLS) on ALL exposed public tables
-- =============================================================================
alter table public.admin_profiles enable row level security;
alter table public.media_assets enable row level security;
alter table public.events enable row level security;
alter table public.publications enable row level security;
alter table public.periods enable row level security;
alter table public.departments enable row level security;
alter table public.people enable row level security;
alter table public.assignments enable row level security;

-- admin_profiles: read own active profile or all 40 if superadmin; mutations strictly via server route handlers
drop policy if exists "admin_profiles_select" on public.admin_profiles;
create policy "admin_profiles_select"
  on public.admin_profiles
  for select
  to authenticated
  using (
    (select auth.uid()) = id
    or private.is_superadmin()
  );

-- media_assets
drop policy if exists "media_assets_select_public" on public.media_assets;
create policy "media_assets_select_public"
  on public.media_assets
  for select
  to anon, authenticated
  using (true);

drop policy if exists "media_assets_insert_active" on public.media_assets;
create policy "media_assets_insert_active"
  on public.media_assets
  for insert
  to authenticated
  with check (private.is_active_member());

drop policy if exists "media_assets_update_active" on public.media_assets;
create policy "media_assets_update_active"
  on public.media_assets
  for update
  to authenticated
  using (private.is_active_member())
  with check (private.is_active_member());

drop policy if exists "media_assets_delete_admin" on public.media_assets;
create policy "media_assets_delete_admin"
  on public.media_assets
  for delete
  to authenticated
  using (private.is_admin_or_superadmin());

-- events: anon sees published only; active staff sees all & writes drafts; admin/superadmin publishes & deletes
drop policy if exists "events_select_anon" on public.events;
create policy "events_select_anon"
  on public.events
  for select
  to anon
  using (status = 'published');

drop policy if exists "events_select_authenticated" on public.events;
create policy "events_select_authenticated"
  on public.events
  for select
  to authenticated
  using (status = 'published' or private.is_active_member());

drop policy if exists "events_insert_member" on public.events;
create policy "events_insert_member"
  on public.events
  for insert
  to authenticated
  with check (
    private.is_admin_or_superadmin()
    or (private.is_active_member() and status = 'draft')
  );

drop policy if exists "events_update_member" on public.events;
create policy "events_update_member"
  on public.events
  for update
  to authenticated
  using (
    private.is_admin_or_superadmin()
    or (private.is_active_member() and status = 'draft')
  )
  with check (
    private.is_admin_or_superadmin()
    or (private.is_active_member() and status = 'draft')
  );

drop policy if exists "events_delete_admin" on public.events;
create policy "events_delete_admin"
  on public.events
  for delete
  to authenticated
  using (private.is_admin_or_superadmin());

-- publications: same role-separated rules as events
drop policy if exists "publications_select_anon" on public.publications;
create policy "publications_select_anon"
  on public.publications
  for select
  to anon
  using (status = 'published' and published_at is not null);

drop policy if exists "publications_select_authenticated" on public.publications;
create policy "publications_select_authenticated"
  on public.publications
  for select
  to authenticated
  using ((status = 'published' and published_at is not null) or private.is_active_member());

drop policy if exists "publications_insert_member" on public.publications;
create policy "publications_insert_member"
  on public.publications
  for insert
  to authenticated
  with check (
    private.is_admin_or_superadmin()
    or (private.is_active_member() and status = 'draft')
  );

drop policy if exists "publications_update_member" on public.publications;
create policy "publications_update_member"
  on public.publications
  for update
  to authenticated
  using (
    private.is_admin_or_superadmin()
    or (private.is_active_member() and status = 'draft')
  )
  with check (
    private.is_admin_or_superadmin()
    or (private.is_active_member() and status = 'draft')
  );

drop policy if exists "publications_delete_admin" on public.publications;
create policy "publications_delete_admin"
  on public.publications
  for delete
  to authenticated
  using (private.is_admin_or_superadmin());

-- periods / departments / people / assignments: public readable, superadmin manageable
drop policy if exists "periods_select_all" on public.periods;
create policy "periods_select_all" on public.periods for select to anon, authenticated using (true);
drop policy if exists "periods_manage_superadmin" on public.periods;
create policy "periods_manage_superadmin" on public.periods for all to authenticated using (private.is_superadmin()) with check (private.is_superadmin());

drop policy if exists "departments_select_all" on public.departments;
create policy "departments_select_all" on public.departments for select to anon, authenticated using (true);
drop policy if exists "departments_manage_superadmin" on public.departments;
create policy "departments_manage_superadmin" on public.departments for all to authenticated using (private.is_superadmin()) with check (private.is_superadmin());

drop policy if exists "people_select_all" on public.people;
create policy "people_select_all" on public.people for select to anon, authenticated using (true);
drop policy if exists "people_manage_superadmin" on public.people;
create policy "people_manage_superadmin" on public.people for all to authenticated using (private.is_superadmin()) with check (private.is_superadmin());

drop policy if exists "assignments_select_all" on public.assignments;
create policy "assignments_select_all" on public.assignments for select to anon, authenticated using (true);
drop policy if exists "assignments_manage_superadmin" on public.assignments;
create policy "assignments_manage_superadmin" on public.assignments for all to authenticated using (private.is_superadmin()) with check (private.is_superadmin());

-- =============================================================================
-- 8. Storage bucket & Storage RLS for smenet-media (max 2 MB, JPEG/PNG/WebP)
-- =============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'smenet-media',
  'smenet-media',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "smenet_media_public_read" on storage.objects;
create policy "smenet_media_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'smenet-media');

drop policy if exists "smenet_media_active_insert" on storage.objects;
create policy "smenet_media_active_insert"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'smenet-media' and private.is_active_member());

drop policy if exists "smenet_media_active_update" on storage.objects;
create policy "smenet_media_active_update"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'smenet-media' and private.is_active_member())
  with check (bucket_id = 'smenet-media' and private.is_active_member());

drop policy if exists "smenet_media_admin_delete" on storage.objects;
create policy "smenet_media_admin_delete"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'smenet-media' and private.is_admin_or_superadmin());

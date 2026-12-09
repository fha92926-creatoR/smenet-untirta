-- =============================================================================
-- SMENET UNTIRTA · Migration 002: Diagram Alir Struktur Kepengurusan (Flowchart)
-- Hak akses:
--   - Publik (anon & authenticated): SELECT
--   - Admin & Superadmin: INSERT, UPDATE, DELETE (private.is_admin_or_superadmin())
--   - Staff biasa: baca saja
-- =============================================================================

create table if not exists public.org_chart_nodes (
  id text primary key,
  parent_id text references public.org_chart_nodes(id) on delete set null,
  title text not null,
  holder_name text not null default '',
  subtitle text not null default '',
  category text not null check (category in ('pimpinan', 'bph', 'divisi', 'staf')),
  photo_media_id text references public.media_assets(id) on delete set null,
  sort_order integer not null default 1 check (sort_order >= 1 and sort_order <= 99),
  updated_by uuid references public.admin_profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.org_chart_nodes
  add column if not exists photo_media_id text references public.media_assets(id) on delete set null;

create index if not exists idx_org_chart_nodes_parent_order
  on public.org_chart_nodes (parent_id, sort_order);

create index if not exists idx_org_chart_nodes_photo_media_id
  on public.org_chart_nodes (photo_media_id)
  where photo_media_id is not null;

alter table public.org_chart_nodes enable row level security;

drop policy if exists "org_chart_select_public" on public.org_chart_nodes;
create policy "org_chart_select_public"
  on public.org_chart_nodes
  for select
  to anon, authenticated
  using (true);

drop policy if exists "org_chart_insert_admin" on public.org_chart_nodes;
create policy "org_chart_insert_admin"
  on public.org_chart_nodes
  for insert
  to authenticated
  with check (private.is_admin_or_superadmin());

drop policy if exists "org_chart_update_admin" on public.org_chart_nodes;
create policy "org_chart_update_admin"
  on public.org_chart_nodes
  for update
  to authenticated
  using (private.is_admin_or_superadmin())
  with check (private.is_admin_or_superadmin());

drop policy if exists "org_chart_delete_admin" on public.org_chart_nodes;
create policy "org_chart_delete_admin"
  on public.org_chart_nodes
  for delete
  to authenticated
  using (private.is_admin_or_superadmin());

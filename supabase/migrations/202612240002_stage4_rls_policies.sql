-- Stage 4: Row Level Security (RLS) policies for every table.
-- Public visitors (anon & authenticated) can read PUBLISHED content only.
-- Only verified admins (profiles.role = 'admin') can insert, update, or delete.

-- ---------------------------------------------------------------------------
-- Helper: check whether the currently signed-in user is an admin
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- ---------------------------------------------------------------------------
-- Enable Row Level Security on all 7 tables
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.sources enable row level security;
alter table public.reviewers enable row level security;
alter table public.duas enable row level security;
alter table public.dua_translations enable row level security;
alter table public.daily_content enable row level security;

-- ---------------------------------------------------------------------------
-- 1. profiles policies
-- ---------------------------------------------------------------------------
drop policy if exists "Users read own profile or admin reads all" on public.profiles;
create policy "Users read own profile or admin reads all"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Admins manage profiles" on public.profiles;
create policy "Admins manage profiles"
  on public.profiles
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 2. categories policies
-- ---------------------------------------------------------------------------
drop policy if exists "Public reads published categories" on public.categories;
create policy "Public reads published categories"
  on public.categories
  for select
  to anon, authenticated
  using (is_published = true or public.is_admin());

drop policy if exists "Admins write categories" on public.categories;
create policy "Admins write categories"
  on public.categories
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 3. sources policies
-- ---------------------------------------------------------------------------
drop policy if exists "Public reads sources for published duas" on public.sources;
create policy "Public reads sources for published duas"
  on public.sources
  for select
  to anon, authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.duas d
      where d.source_id = sources.id
        and d.status = 'published'
    )
  );

drop policy if exists "Admins write sources" on public.sources;
create policy "Admins write sources"
  on public.sources
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 4. reviewers policies
-- ---------------------------------------------------------------------------
drop policy if exists "Public reads reviewers for published duas" on public.reviewers;
create policy "Public reads reviewers for published duas"
  on public.reviewers
  for select
  to anon, authenticated
  using (
    public.is_admin()
    or (
      is_active = true
      and exists (
        select 1
        from public.duas d
        where d.reviewer_id = reviewers.id
          and d.status = 'published'
      )
    )
  );

drop policy if exists "Admins write reviewers" on public.reviewers;
create policy "Admins write reviewers"
  on public.reviewers
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 5. duas policies
-- ---------------------------------------------------------------------------
drop policy if exists "Public reads published duas only" on public.duas;
create policy "Public reads published duas only"
  on public.duas
  for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "Admins write duas" on public.duas;
create policy "Admins write duas"
  on public.duas
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 6. dua_translations policies
-- ---------------------------------------------------------------------------
drop policy if exists "Public reads translations for published duas" on public.dua_translations;
create policy "Public reads translations for published duas"
  on public.dua_translations
  for select
  to anon, authenticated
  using (
    public.is_admin()
    or (
      (language_code = 'en' or is_reviewed = true)
      and exists (
        select 1
        from public.duas d
        where d.id = dua_translations.dua_id
          and d.status = 'published'
      )
    )
  );

drop policy if exists "Admins write dua translations" on public.dua_translations;
create policy "Admins write dua translations"
  on public.dua_translations
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 7. daily_content policies
-- ---------------------------------------------------------------------------
drop policy if exists "Public reads published daily content" on public.daily_content;
create policy "Public reads published daily content"
  on public.daily_content
  for select
  to anon, authenticated
  using (
    public.is_admin()
    or (
      status = 'published'
      and (
        content_type <> 'dua'
        or exists (
          select 1
          from public.duas d
          where d.id = daily_content.dua_id
            and d.status = 'published'
        )
      )
    )
  );

drop policy if exists "Admins write daily content" on public.daily_content;
create policy "Admins write daily content"
  on public.daily_content
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

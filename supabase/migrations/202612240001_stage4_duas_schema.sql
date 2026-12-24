-- Stage 4: Core schema for DeenAthar Du'as, editorial review workflow, and daily content.
-- Shared PostgreSQL schema designed for both the Next.js website and future Flutter app.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Shared trigger helper for updated_at timestamps
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. profiles (linked 1:1 with Supabase auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'member'
    constraint profiles_role_check check (role in ('member', 'reviewer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Automatically create a member profile when a new Supabase Auth user signs up.
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    'member'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- Prevent non-admin users from escalating their own role via direct API calls.
create or replace function public.prevent_profile_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_is_admin boolean;
begin
  if new.role is distinct from old.role then
    -- Allow service-role / SQL editor migrations where auth.uid() is null.
    if auth.uid() is not null then
      select exists (
        select 1 from public.profiles p
        where p.id = auth.uid() and p.role = 'admin'
      ) into caller_is_admin;

      if not caller_is_admin then
        raise exception 'Only administrators can change profile roles.';
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists guard_profile_role_changes on public.profiles;
create trigger guard_profile_role_changes
  before update on public.profiles
  for each row execute function public.prevent_profile_role_self_escalation();

-- ---------------------------------------------------------------------------
-- 2. categories
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    constraint categories_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null
    constraint categories_name_nonempty check (length(trim(name)) > 0),
  description text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_categories_updated_at on public.categories;
create trigger set_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 3. sources (reference books for authentic du'as)
-- ---------------------------------------------------------------------------
create table if not exists public.sources (
  id uuid primary key default gen_random_uuid(),
  book_name text not null unique
    constraint sources_book_name_nonempty check (length(trim(book_name)) > 0),
  author text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_sources_updated_at on public.sources;
create trigger set_sources_updated_at
  before update on public.sources
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. reviewers (qualified reviewers who verify religious content)
-- ---------------------------------------------------------------------------
create table if not exists public.reviewers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  full_name text not null
    constraint reviewers_full_name_nonempty check (length(trim(full_name)) > 0),
  credentials text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_reviewers_updated_at on public.reviewers;
create trigger set_reviewers_updated_at
  before update on public.reviewers
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 5. duas
-- ---------------------------------------------------------------------------
create table if not exists public.duas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    constraint duas_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  category_id uuid references public.categories(id) on delete set null,
  arabic_text text not null
    constraint duas_arabic_nonempty check (length(trim(arabic_text)) > 0),
  transliteration text not null default '',
  source_id uuid references public.sources(id) on delete restrict,
  reference_number text not null default '[NEEDS SOURCE]',
  grading text not null default '[NEEDS SOURCE]',
  reviewer_id uuid references public.reviewers(id) on delete restrict,
  reviewed_at timestamptz,
  status text not null default 'draft'
    constraint duas_status_check check (status in ('draft', 'reviewed', 'published')),
  published_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Database-level rule: never allow publishing without a verified source and reviewer.
  constraint duas_publish_requires_source_and_reviewer check (
    status <> 'published'
    or (
      source_id is not null
      and reviewer_id is not null
      and length(trim(reference_number)) > 0
      and upper(trim(reference_number)) <> '[NEEDS SOURCE]'
      and length(trim(grading)) > 0
      and upper(trim(grading)) <> '[NEEDS SOURCE]'
      and length(trim(arabic_text)) > 0
    )
  )
);

create index if not exists idx_duas_status_category
  on public.duas (status, category_id);

drop trigger if exists set_duas_updated_at on public.duas;
create trigger set_duas_updated_at
  before update on public.duas
  for each row execute function public.set_updated_at();

create or replace function public.enforce_dua_publish_rules()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'published' then
    if new.source_id is null then
      raise exception 'Cannot publish a du''a without a source.';
    end if;

    if new.reviewer_id is null then
      raise exception 'Cannot publish a du''a without a reviewer.';
    end if;

    if length(trim(coalesce(new.reference_number, ''))) = 0
       or upper(trim(new.reference_number)) = '[NEEDS SOURCE]' then
      raise exception 'Cannot publish a du''a without a reference number.';
    end if;

    if length(trim(coalesce(new.grading, ''))) = 0
       or upper(trim(new.grading)) = '[NEEDS SOURCE]' then
      raise exception 'Cannot publish a du''a without a grading.';
    end if;

    new.reviewed_at = coalesce(new.reviewed_at, now());
    new.published_at = coalesce(new.published_at, now());
  elsif new.status = 'reviewed' then
    if new.reviewer_id is not null then
      new.reviewed_at = coalesce(new.reviewed_at, now());
    end if;
    new.published_at = null;
  else
    new.published_at = null;
  end if;

  return new;
end;
$$;

drop trigger if exists check_dua_publish_rules on public.duas;
create trigger check_dua_publish_rules
  before insert or update on public.duas
  for each row execute function public.enforce_dua_publish_rules();

-- ---------------------------------------------------------------------------
-- 6. dua_translations (English first, ready for Tamil 'ta' and Sinhala 'si')
-- ---------------------------------------------------------------------------
create table if not exists public.dua_translations (
  id uuid primary key default gen_random_uuid(),
  dua_id uuid not null references public.duas(id) on delete cascade,
  language_code text not null
    constraint dua_translations_language_check check (language_code in ('en', 'ta', 'si')),
  title text not null
    constraint dua_translations_title_nonempty check (length(trim(title)) > 0),
  translation text not null
    constraint dua_translations_body_nonempty check (length(trim(translation)) > 0),
  virtue_or_context text,
  is_reviewed boolean not null default false,
  reviewer_id uuid references public.reviewers(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dua_translations_unique_lang unique (dua_id, language_code)
);

create index if not exists idx_dua_translations_lang_dua
  on public.dua_translations (language_code, dua_id);

drop trigger if exists set_dua_translations_updated_at on public.dua_translations;
create trigger set_dua_translations_updated_at
  before update on public.dua_translations
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 7. daily_content (schedules "du'a of the day" and future daily ayah)
-- ---------------------------------------------------------------------------
create table if not exists public.daily_content (
  id uuid primary key default gen_random_uuid(),
  content_date date not null,
  content_type text not null
    constraint daily_content_type_check check (content_type in ('dua', 'ayah')),
  dua_id uuid references public.duas(id) on delete cascade,
  status text not null default 'draft'
    constraint daily_content_status_check check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint daily_content_unique_day_type unique (content_date, content_type),
  constraint daily_content_dua_required check (
    content_type <> 'dua' or dua_id is not null
  )
);

create index if not exists idx_daily_content_lookup
  on public.daily_content (content_type, content_date desc);

drop trigger if exists set_daily_content_updated_at on public.daily_content;
create trigger set_daily_content_updated_at
  before update on public.daily_content
  for each row execute function public.set_updated_at();

-- Refuse publishing a daily du'a schedule unless the linked du'a itself is published.
create or replace function public.enforce_daily_content_publish_rules()
returns trigger
language plpgsql
as $$
declare
  linked_status text;
begin
  if new.status = 'published' and new.content_type = 'dua' then
    select status into linked_status
    from public.duas
    where id = new.dua_id;

    if linked_status is distinct from 'published' then
      raise exception 'Cannot publish a daily du''a unless the linked du''a is already published.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists check_daily_content_publish_rules on public.daily_content;
create trigger check_daily_content_publish_rules
  before insert or update on public.daily_content
  for each row execute function public.enforce_daily_content_publish_rules();

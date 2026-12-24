-- Stage 6: Learn pages schema (99 Names, Prophet stories, Hadith, New to Islam).
-- Uses the exact same source, reviewer, and Row Level Security rules as Du'as.

-- ---------------------------------------------------------------------------
-- 1. learn_items
-- ---------------------------------------------------------------------------
create table if not exists public.learn_items (
  id uuid primary key default gen_random_uuid(),
  section text not null
    constraint learn_items_section_check
      check (section in ('99-names', 'prophet-stories', 'hadith', 'new-to-islam')),
  slug text not null
    constraint learn_items_slug_format
      check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  sort_order integer not null default 0,
  arabic_text text,
  transliteration text not null default '',
  source_id uuid references public.sources(id) on delete restrict,
  reference_number text not null default '[NEEDS SOURCE]',
  grading text not null default '[NEEDS SOURCE]',
  reviewer_id uuid references public.reviewers(id) on delete restrict,
  reviewed_at timestamptz,
  status text not null default 'draft'
    constraint learn_items_status_check
      check (status in ('draft', 'reviewed', 'published')),
  published_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint learn_items_unique_section_slug unique (section, slug),
  -- Database-level rule: refuse publishing without a verified source and reviewer.
  -- Hadith also requires a verified grading and Arabic text; 99 Names requires Arabic text.
  constraint learn_items_publish_requires_source_and_reviewer check (
    status <> 'published'
    or (
      source_id is not null
      and reviewer_id is not null
      and length(trim(reference_number)) > 0
      and upper(trim(reference_number)) <> '[NEEDS SOURCE]'
      and (
        section <> 'hadith'
        or (
          length(trim(grading)) > 0
          and upper(trim(grading)) <> '[NEEDS SOURCE]'
          and length(trim(coalesce(arabic_text, ''))) > 0
        )
      )
      and (
        section <> '99-names'
        or length(trim(coalesce(arabic_text, ''))) > 0
      )
    )
  )
);

create index if not exists idx_learn_items_section_status
  on public.learn_items (section, status, sort_order);

drop trigger if exists set_learn_items_updated_at on public.learn_items;
create trigger set_learn_items_updated_at
  before update on public.learn_items
  for each row execute function public.set_updated_at();

create or replace function public.enforce_learn_item_publish_rules()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'published' then
    if new.source_id is null then
      raise exception 'Cannot publish a learn item without a source.';
    end if;

    if new.reviewer_id is null then
      raise exception 'Cannot publish a learn item without a reviewer.';
    end if;

    if length(trim(coalesce(new.reference_number, ''))) = 0
       or upper(trim(new.reference_number)) = '[NEEDS SOURCE]' then
      raise exception 'Cannot publish a learn item without a reference number.';
    end if;

    if new.section = 'hadith' then
      if length(trim(coalesce(new.grading, ''))) = 0
         or upper(trim(new.grading)) = '[NEEDS SOURCE]' then
        raise exception 'Cannot publish a hadith without a verified grading.';
      end if;
      if length(trim(coalesce(new.arabic_text, ''))) = 0 then
        raise exception 'Cannot publish a hadith without Arabic text.';
      end if;
    end if;

    if new.section = '99-names' and length(trim(coalesce(new.arabic_text, ''))) = 0 then
      raise exception 'Cannot publish a Name of Allah without Arabic text.';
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

drop trigger if exists check_learn_item_publish_rules on public.learn_items;
create trigger check_learn_item_publish_rules
  before insert or update on public.learn_items
  for each row execute function public.enforce_learn_item_publish_rules();

-- ---------------------------------------------------------------------------
-- 2. learn_item_translations (English now, Tamil 'ta' and Sinhala 'si' ready)
-- ---------------------------------------------------------------------------
create table if not exists public.learn_item_translations (
  id uuid primary key default gen_random_uuid(),
  learn_item_id uuid not null references public.learn_items(id) on delete cascade,
  language_code text not null
    constraint learn_translations_language_check check (language_code in ('en', 'ta', 'si')),
  title text not null
    constraint learn_translations_title_nonempty check (length(trim(title)) > 0),
  summary text not null default '',
  body text not null
    constraint learn_translations_body_nonempty check (length(trim(body)) > 0),
  is_reviewed boolean not null default false,
  reviewer_id uuid references public.reviewers(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint learn_translations_unique_lang unique (learn_item_id, language_code)
);

create index if not exists idx_learn_translations_lang_item
  on public.learn_item_translations (language_code, learn_item_id);

drop trigger if exists set_learn_translations_updated_at on public.learn_item_translations;
create trigger set_learn_translations_updated_at
  before update on public.learn_item_translations
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 3. Enable Row Level Security and define strict policies
-- ---------------------------------------------------------------------------
alter table public.learn_items enable row level security;
alter table public.learn_item_translations enable row level security;

drop policy if exists "Public reads published learn items only" on public.learn_items;
create policy "Public reads published learn items only"
  on public.learn_items
  for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "Admins write learn items" on public.learn_items;
create policy "Admins write learn items"
  on public.learn_items
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public reads translations for published learn items" on public.learn_item_translations;
create policy "Public reads translations for published learn items"
  on public.learn_item_translations
  for select
  to anon, authenticated
  using (
    public.is_admin()
    or (
      (language_code = 'en' or is_reviewed = true)
      and exists (
        select 1
        from public.learn_items l
        where l.id = learn_item_translations.learn_item_id
          and l.status = 'published'
      )
    )
  );

drop policy if exists "Admins write learn item translations" on public.learn_item_translations;
create policy "Admins write learn item translations"
  on public.learn_item_translations
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Expand public read policies on sources & reviewers to also cover published learn_items.
drop policy if exists "Public reads sources for published duas" on public.sources;
create policy "Public reads sources for published content"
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
    or exists (
      select 1
      from public.learn_items l
      where l.source_id = sources.id
        and l.status = 'published'
    )
  );

drop policy if exists "Public reads reviewers for published duas" on public.reviewers;
create policy "Public reads reviewers for published content"
  on public.reviewers
  for select
  to anon, authenticated
  using (
    public.is_admin()
    or (
      is_active = true
      and (
        exists (
          select 1
          from public.duas d
          where d.reviewer_id = reviewers.id
            and d.status = 'published'
        )
        or exists (
          select 1
          from public.learn_items l
          where l.reviewer_id = reviewers.id
            and l.status = 'published'
        )
      )
    )
  );

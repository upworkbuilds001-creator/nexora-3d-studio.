-- NEXORA 3D STUDIO: core schema
-- Creates tables, constraints, indexes and triggers. Row Level Security is in the next migration.

-- ---------------------------------------------------------------------------
-- Shared trigger: keep updated_at current
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles (one row per auth user)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text check (char_length(full_name) between 1 and 120),
  -- 'client' is the default. 'admin' is granted manually in SQL, never by sign-up.
  role        text not null default 'client' check (role in ('client', 'admin')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create unique index profiles_email_key on public.profiles (lower(email));

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Create a profile automatically whenever someone registers.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Portfolio: categories, projects, images
-- ---------------------------------------------------------------------------
create table public.project_categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text not null check (char_length(name) between 1 and 80),
  description text check (char_length(description) <= 500),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger project_categories_set_updated_at
  before update on public.project_categories
  for each row execute function public.set_updated_at();

create table public.projects (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title           text not null check (char_length(title) between 1 and 160),
  summary         text not null check (char_length(summary) between 1 and 300),
  description     text not null default '' check (char_length(description) <= 10000),
  client_name     text not null default '' check (char_length(client_name) <= 160),
  year            integer check (year between 1990 and 2100),
  category_id     uuid not null references public.project_categories (id) on delete restrict,
  -- Storage path inside the 'project-media' bucket, for example 'projects/<id>/cover.webp'.
  cover_path      text,
  tools           text[] not null default '{}',
  process_steps   text[] not null default '{}',
  is_published    boolean not null default false,
  is_featured     boolean not null default false,
  sort_order      integer not null default 0,
  -- Full-text search over the public fields.
  search_vector   tsvector generated always as (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(client_name, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(summary, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'C')
  ) stored,
  created_by      uuid references public.profiles (id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  published_at    timestamptz,
  constraint projects_published_has_date check (not is_published or published_at is not null)
);

create index projects_category_idx on public.projects (category_id);
create index projects_published_idx on public.projects (is_published, sort_order) where is_published;
create index projects_featured_idx on public.projects (is_featured) where is_featured and is_published;
create index projects_search_idx on public.projects using gin (search_vector);
create index projects_tools_idx on public.projects using gin (tools);

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

create table public.project_images (
  id           uuid primary key default gen_random_uuid(),
  project_id   uuid not null references public.projects (id) on delete cascade,
  storage_path text not null unique check (char_length(storage_path) between 1 and 500),
  alt_text     text not null check (char_length(alt_text) between 1 and 250),
  width        integer check (width > 0),
  height       integer check (height > 0),
  bytes        integer check (bytes > 0 and bytes <= 10485760),
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  constraint project_images_order_unique unique (project_id, sort_order) deferrable initially deferred
);

create index project_images_project_idx on public.project_images (project_id, sort_order);

-- ---------------------------------------------------------------------------
-- Services
-- ---------------------------------------------------------------------------
create table public.services (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title         text not null check (char_length(title) between 1 and 120),
  summary       text not null check (char_length(summary) between 1 and 300),
  description   text not null default '' check (char_length(description) <= 5000),
  image_path    text,
  deliverables  text[] not null default '{}',
  process_steps text[] not null default '{}',
  is_published  boolean not null default true,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index services_published_idx on public.services (is_published, sort_order);

create trigger services_set_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Enquiries (client project requests)
-- ---------------------------------------------------------------------------
create table public.enquiries (
  id             uuid primary key default gen_random_uuid(),
  reference      text not null unique check (reference ~ '^NX-[A-Z0-9]{6,12}$'),
  service_id     uuid references public.services (id) on delete set null,
  -- Snapshot of the service title at submission time, so history survives renames or deletes.
  service_title  text not null check (char_length(service_title) between 1 and 120),
  name           text not null check (char_length(name) between 2 and 120),
  email          text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  budget         text not null check (budget in ('Under $1,000', '$1,000 to $5,000', '$5,000 to $15,000', '$15,000 and above', 'Not sure yet')),
  deadline       text not null default '' check (char_length(deadline) <= 80),
  description    text not null check (char_length(description) between 20 and 3000),
  status         text not null default 'new' check (status in ('new', 'in_review', 'quoted', 'won', 'lost', 'archived')),
  -- HMAC of the client IP, never the raw address. Used for abuse review only.
  ip_hash        text check (char_length(ip_hash) <= 128),
  user_agent     text check (char_length(user_agent) <= 300),
  -- Set when a logged-in client submits. Null for anonymous enquiries.
  submitted_by   uuid references public.profiles (id) on delete set null,
  responded_at   timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index enquiries_status_created_idx on public.enquiries (status, created_at desc);
create index enquiries_created_idx on public.enquiries (created_at desc);
create index enquiries_email_idx on public.enquiries (lower(email));
create index enquiries_service_idx on public.enquiries (service_id);
create index enquiries_submitted_by_idx on public.enquiries (submitted_by);

create trigger enquiries_set_updated_at
  before update on public.enquiries
  for each row execute function public.set_updated_at();

create table public.enquiry_references (
  id            uuid primary key default gen_random_uuid(),
  enquiry_id    uuid not null references public.enquiries (id) on delete cascade,
  storage_path  text not null unique check (char_length(storage_path) between 1 and 500),
  original_name text not null check (char_length(original_name) between 1 and 255),
  mime_type     text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp', 'application/pdf')),
  size_bytes    integer not null check (size_bytes > 0 and size_bytes <= 26214400),
  created_at    timestamptz not null default now()
);

create index enquiry_references_enquiry_idx on public.enquiry_references (enquiry_id);

create table public.enquiry_notes (
  id           uuid primary key default gen_random_uuid(),
  enquiry_id   uuid not null references public.enquiries (id) on delete cascade,
  author_id    uuid references public.profiles (id) on delete set null,
  body         text not null check (char_length(body) between 1 and 5000),
  created_at   timestamptz not null default now()
);

create index enquiry_notes_enquiry_idx on public.enquiry_notes (enquiry_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Blog
-- ---------------------------------------------------------------------------
create table public.blog_categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text not null check (char_length(name) between 1 and 80),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger blog_categories_set_updated_at
  before update on public.blog_categories
  for each row execute function public.set_updated_at();

create table public.blog_posts (
  id                  uuid primary key default gen_random_uuid(),
  slug                text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title               text not null check (char_length(title) between 1 and 200),
  excerpt             text not null default '' check (char_length(excerpt) <= 300),
  body                text not null default '' check (char_length(body) <= 100000),
  category_id         uuid references public.blog_categories (id) on delete set null,
  featured_image_path text,
  meta_title          text check (char_length(meta_title) <= 70),
  meta_description    text check (char_length(meta_description) <= 160),
  status              text not null default 'draft' check (status in ('draft', 'published')),
  author_id           uuid references public.profiles (id) on delete set null,
  read_minutes        integer not null default 1 check (read_minutes between 1 and 120),
  search_vector       tsvector generated always as (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(excerpt, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(body, '')), 'C')
  ) stored,
  published_at        timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint blog_published_has_date check (status <> 'published' or published_at is not null)
);

create index blog_posts_category_idx on public.blog_posts (category_id);
create index blog_posts_published_idx on public.blog_posts (published_at desc) where status = 'published';
create index blog_posts_search_idx on public.blog_posts using gin (search_vector);

create trigger blog_posts_set_updated_at
  before update on public.blog_posts
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Testimonials
-- ---------------------------------------------------------------------------
create table public.testimonials (
  id            uuid primary key default gen_random_uuid(),
  quote         text not null check (char_length(quote) between 10 and 1000),
  client_name   text not null check (char_length(client_name) between 1 and 120),
  client_role   text not null default '' check (char_length(client_role) <= 120),
  company       text not null default '' check (char_length(company) <= 160),
  project_id    uuid references public.projects (id) on delete set null,
  is_published  boolean not null default false,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index testimonials_published_idx on public.testimonials (is_published, sort_order);

create trigger testimonials_set_updated_at
  before update on public.testimonials
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Website settings: one row per key, value stored as JSON.
-- Keys: 'studio', 'contact', 'social', 'homepage', 'stats'
-- ---------------------------------------------------------------------------
create table public.website_settings (
  key         text primary key check (key in ('studio', 'contact', 'social', 'homepage', 'stats')),
  value       jsonb not null default '{}'::jsonb check (jsonb_typeof(value) = 'object'),
  updated_by  uuid references public.profiles (id) on delete set null,
  updated_at  timestamptz not null default now()
);

create trigger website_settings_set_updated_at
  before update on public.website_settings
  for each row execute function public.set_updated_at();

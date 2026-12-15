-- NEXORA 3D STUDIO: row level security
--
-- Rules in short:
--   * Anonymous visitors can read only published content.
--   * Anonymous visitors cannot read or write enquiries. The website writes enquiries
--     from the server with the service role key, after validation and rate limiting.
--   * Clients can read and update their own profile (name only) and read their own enquiries.
--   * Admins can manage everything.
--   * Nobody can change their own role through the API.

-- ---------------------------------------------------------------------------
-- Helper: is the current user an admin?
-- security definer lets it read profiles without recursion through RLS.
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Enable RLS on every public table
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.project_categories enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.services enable row level security;
alter table public.enquiries enable row level security;
alter table public.enquiry_references enable row level security;
alter table public.enquiry_notes enable row level security;
alter table public.blog_categories enable row level security;
alter table public.blog_posts enable row level security;
alter table public.testimonials enable row level security;
alter table public.website_settings enable row level security;

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create policy profiles_select_own_or_admin on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id or (select public.is_admin()));

create policy profiles_update_own on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy profiles_admin_update on public.profiles
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Column-level grant: the API may change full_name and role. Email is never writable
-- through the API; it is kept in sync by Supabase Auth.
-- A trigger below stops anyone except an admin from changing role.
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Changes made with no user session (SQL editor, service role jobs) are trusted.
  if new.role is distinct from old.role
     and (select auth.uid()) is not null
     and not (select public.is_admin()) then
    raise exception 'Only an administrator can change a role.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_profile_role();

-- ---------------------------------------------------------------------------
-- Project categories: public read, admin write
-- ---------------------------------------------------------------------------
create policy project_categories_public_read on public.project_categories
  for select to anon, authenticated
  using (true);

create policy project_categories_admin_write on public.project_categories
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Projects: published only for the public
-- ---------------------------------------------------------------------------
create policy projects_public_read on public.projects
  for select to anon, authenticated
  using (is_published or (select public.is_admin()));

create policy projects_admin_write on public.projects
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Project images: visible when the parent project is visible
-- ---------------------------------------------------------------------------
create policy project_images_public_read on public.project_images
  for select to anon, authenticated
  using (
    (select public.is_admin())
    or exists (
      select 1 from public.projects p
      where p.id = project_images.project_id and p.is_published
    )
  );

create policy project_images_admin_write on public.project_images
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Services: published only for the public
-- ---------------------------------------------------------------------------
create policy services_public_read on public.services
  for select to anon, authenticated
  using (is_published or (select public.is_admin()));

create policy services_admin_write on public.services
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Enquiries: no anonymous access at all.
-- Clients see their own. Admins manage all.
-- Inserts happen server side (service role), so there is no insert policy for clients.
-- ---------------------------------------------------------------------------
create policy enquiries_client_read_own on public.enquiries
  for select to authenticated
  using (submitted_by = (select auth.uid()));

create policy enquiries_admin_all on public.enquiries
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy enquiry_references_admin_all on public.enquiry_references
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy enquiry_notes_admin_all on public.enquiry_notes
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Blog: published only for the public
-- ---------------------------------------------------------------------------
create policy blog_categories_public_read on public.blog_categories
  for select to anon, authenticated
  using (true);

create policy blog_categories_admin_write on public.blog_categories
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy blog_posts_public_read on public.blog_posts
  for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));

create policy blog_posts_admin_write on public.blog_posts
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Testimonials: published only for the public
-- ---------------------------------------------------------------------------
create policy testimonials_public_read on public.testimonials
  for select to anon, authenticated
  using (is_published or (select public.is_admin()));

create policy testimonials_admin_write on public.testimonials
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Website settings: public read (contact and studio details are public),
-- admin write.
-- ---------------------------------------------------------------------------
create policy website_settings_public_read on public.website_settings
  for select to anon, authenticated
  using (true);

create policy website_settings_admin_write on public.website_settings
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Table privileges. RLS is the real gate, but revoke the broad default grants too.
-- ---------------------------------------------------------------------------
revoke all on all tables in schema public from anon, authenticated;

grant select on public.project_categories, public.projects, public.project_images,
  public.services, public.blog_categories, public.blog_posts,
  public.testimonials, public.website_settings to anon, authenticated;

grant select on public.profiles, public.enquiries to authenticated;

-- Column-level update: full_name and role only. Email is never writable through the API.
-- The guard_profile_role trigger stops non-admins from changing role.
grant update (full_name, role) on public.profiles to authenticated;

grant insert, update, delete on public.project_categories, public.projects, public.project_images,
  public.services, public.blog_categories, public.blog_posts,
  public.testimonials, public.website_settings,
  public.enquiries, public.enquiry_references, public.enquiry_notes to authenticated;

-- NEXORA 3D STUDIO: storage buckets and their access rules.
--
-- project-media:        public bucket for portfolio, service and blog images.
--                       Anyone can view. Only admins can upload, replace or delete.
-- enquiry-references:   private bucket for client reference files.
--                       Nobody public. Uploads happen server side with the service role
--                       (after type and size checks). Admins can read and delete.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'project-media',
    'project-media',
    true,
    10485760,                                   -- 10 MB per image
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'enquiry-references',
    'enquiry-references',
    false,
    26214400,                                   -- 25 MB per reference file
    array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  )
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------------
-- storage.objects policies
-- ---------------------------------------------------------------------------
create policy project_media_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'project-media');

create policy project_media_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'project-media' and (select public.is_admin()));

create policy project_media_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'project-media' and (select public.is_admin()))
  with check (bucket_id = 'project-media' and (select public.is_admin()));

create policy project_media_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'project-media' and (select public.is_admin()));

create policy enquiry_references_admin_read on storage.objects
  for select to authenticated
  using (bucket_id = 'enquiry-references' and (select public.is_admin()));

create policy enquiry_references_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'enquiry-references' and (select public.is_admin()));

// Tests the NEXORA Supabase migrations against PGlite (real Postgres engine).
// Supabase-only pieces (auth schema, storage schema, anon/authenticated roles, auth.uid)
// are stubbed to match how Supabase provides them.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const MIG = fileURLToPath(new URL("../migrations", import.meta.url));
const files = [
  "20261209000001_core_schema.sql",
  "20261209000002_rls_policies.sql",
  "20261209000003_storage_buckets.sql",
];

const stub = `
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
create schema storage;
create table auth.users (
  id uuid primary key,
  email text,
  raw_user_meta_data jsonb default '{}'::jsonb
);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
create table storage.buckets (
  id text primary key, name text, public boolean default false,
  file_size_limit bigint, allowed_mime_types text[]
);
create table storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text references storage.buckets(id), name text
);
alter table storage.objects enable row level security;
grant usage on schema public, auth, storage to anon, authenticated, service_role;
grant select on storage.objects, storage.buckets to anon, authenticated;
grant insert, update, delete on storage.objects to authenticated;
grant execute on function auth.uid() to anon, authenticated;
`;

const db = new PGlite();
let pass = 0;
let fail = 0;
const results = [];

function check(name, ok, detail = "") {
  if (ok) pass++;
  else fail++;
  results.push(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`);
}

async function expectError(name, sql, params = []) {
  try {
    await db.query(sql, params);
    check(name, false, "expected an error, none raised");
  } catch (e) {
    check(name, true, e.message.split("\n")[0]);
  }
}

async function asRole(role, uid) {
  await db.exec("reset role");
  await db.exec(`select set_config('request.jwt.claim.sub', '${uid ?? ""}', false)`);
  if (role) await db.exec(`set role ${role}`);
}

async function count(sql, params = []) {
  const r = await db.query(sql, params);
  return Number(r.rows[0].n);
}

const ADMIN = "00000000-0000-0000-0000-00000000000a";
const USER = "00000000-0000-0000-0000-00000000000b";
const OTHER = "00000000-0000-0000-0000-00000000000c";

try {
  await db.exec(stub);
  for (const f of files) {
    await db.exec(readFileSync(`${MIG}/${f}`, "utf8"));
  }
  check("all migrations apply cleanly", true);

  // Seed as the database owner (no user session).
  await db.exec(`
    insert into auth.users (id, email, raw_user_meta_data) values
      ('${ADMIN}', 'admin@nexora.example', '{"full_name":"Admin"}'),
      ('${USER}', 'client@example.com', '{"full_name":"Client One"}'),
      ('${OTHER}', 'other@example.com', '{}');
  `);
  check("sign-up creates a profile automatically",
    (await count("select count(*)::int n from public.profiles")) === 3);
  check("new profiles default to role client",
    (await count("select count(*)::int n from public.profiles where role = 'client'")) === 3);

  await db.exec(`update public.profiles set role = 'admin' where id = '${ADMIN}'`);

  await db.exec(`
    insert into public.project_categories (id, slug, name) values
      ('10000000-0000-0000-0000-000000000001', 'characters', 'Characters'),
      ('10000000-0000-0000-0000-000000000002', 'products', 'Products');
    insert into public.projects (id, slug, title, summary, category_id, is_published, published_at) values
      ('20000000-0000-0000-0000-000000000001', 'aurelia', 'Aurelia Guardian', 'Hero character', '10000000-0000-0000-0000-000000000001', true, now()),
      ('20000000-0000-0000-0000-000000000002', 'secret-draft', 'Secret Draft', 'Not ready', '10000000-0000-0000-0000-000000000002', false, null);
    insert into public.project_images (project_id, storage_path, alt_text, sort_order) values
      ('20000000-0000-0000-0000-000000000001', 'projects/aurelia/cover.webp', 'Aurelia cover', 0),
      ('20000000-0000-0000-0000-000000000002', 'projects/draft/cover.webp', 'Draft cover', 0);
    insert into public.services (slug, title, summary) values
      ('3d-modelling', '3D Modelling', 'Clean models');
    insert into public.blog_categories (slug, name) values ('process', 'Process');
    insert into public.blog_posts (slug, title, status, published_at) values
      ('live-post', 'Live post', 'published', now()),
      ('draft-post', 'Draft post', 'draft', null);
    insert into public.testimonials (quote, client_name, is_published) values
      ('They delivered exactly what the brief asked for.', 'Daniel', true),
      ('This one is still waiting for approval.', 'Pending', false);
    insert into public.website_settings (key, value) values
      ('studio', '{"name":"NEXORA 3D STUDIO"}');
    insert into public.enquiries (reference, service_title, name, email, budget, description)
      values ('NX-ABC123', '3D Modelling', 'Client One', 'client@example.com', '$1,000 to $5,000',
              'A long enough description for the test enquiry.');
    insert into public.enquiries (reference, service_title, name, email, budget, description, submitted_by)
      values ('NX-OWN123', '3D Modelling', 'Client One', 'client@example.com', '$1,000 to $5,000',
              'This enquiry belongs to the signed in client.', '${USER}');
    insert into storage.buckets (id) values ('project-media') on conflict do nothing;
  `);
  // The insert above used ON CONFLICT on storage.buckets; the migration already created it.
  check("seed data loads", true);

  // --- Constraints -------------------------------------------------------
  await expectError("rejects an unknown budget value",
    `insert into public.enquiries (reference, service_title, name, email, budget, description)
     values ('NX-BAD001', 'x', 'Bad Budget', 'a@b.co', 'Free', 'A long enough description here.')`);
  await expectError("rejects a malformed email",
    `insert into public.enquiries (reference, service_title, name, email, budget, description)
     values ('NX-BAD002', 'x', 'Bad Email', 'not-an-email', 'Not sure yet', 'A long enough description here.')`);
  await expectError("rejects a too-short enquiry description",
    `insert into public.enquiries (reference, service_title, name, email, budget, description)
     values ('NX-BAD003', 'x', 'Short', 'a@b.co', 'Not sure yet', 'too short')`);
  await expectError("rejects a published project without a publish date",
    `insert into public.projects (slug, title, summary, category_id, is_published, published_at)
     values ('no-date', 'No date', 'x', '10000000-0000-0000-0000-000000000001', true, null)`);
  await expectError("rejects a published blog post without a publish date",
    `insert into public.blog_posts (slug, title, status, published_at) values ('no-date-post', 'x', 'published', null)`);
  await expectError("rejects an unsupported reference file type",
    `insert into public.enquiry_references (enquiry_id, storage_path, original_name, mime_type, size_bytes)
     values ((select id from public.enquiries limit 1), 'refs/evil.exe', 'evil.exe', 'application/x-msdownload', 100)`);
  await expectError("rejects a reference file over 25 MB",
    `insert into public.enquiry_references (enquiry_id, storage_path, original_name, mime_type, size_bytes)
     values ((select id from public.enquiries limit 1), 'refs/big.pdf', 'big.pdf', 'application/pdf', 26214401)`);
  await expectError("rejects a bad category slug",
    `insert into public.project_categories (slug, name) values ('Bad Slug!', 'x')`);
  await expectError("rejects a duplicate project image order within one project",
    `insert into public.project_images (project_id, storage_path, alt_text, sort_order)
     values ('20000000-0000-0000-0000-000000000001', 'projects/aurelia/dupe.webp', 'Dupe', 0)`);
  await expectError("rejects a setting key outside the allowed list",
    `insert into public.website_settings (key, value) values ('secrets', '{}')`);
  await expectError("rejects an invalid enquiry status",
    `update public.enquiries set status = 'spam' where reference = 'NX-ABC123'`);
  await expectError("deleting a category that has projects is blocked",
    `delete from public.project_categories where id = '10000000-0000-0000-0000-000000000001'`);

  // --- Anonymous visitor -------------------------------------------------
  await asRole("anon", null);
  check("anon sees only published projects",
    (await count("select count(*)::int n from public.projects")) === 1);
  check("anon sees only published project images",
    (await count("select count(*)::int n from public.project_images")) === 1);
  check("anon sees only published blog posts",
    (await count("select count(*)::int n from public.blog_posts")) === 1);
  check("anon sees only published testimonials",
    (await count("select count(*)::int n from public.testimonials")) === 1);
  check("anon can read website settings",
    (await count("select count(*)::int n from public.website_settings")) === 1);
  await expectError("anon cannot read enquiries", `select * from public.enquiries`);
  await expectError("anon cannot insert an enquiry directly",
    `insert into public.enquiries (reference, service_title, name, email, budget, description)
     values ('NX-ANON01', 'x', 'Anon', 'a@b.co', 'Not sure yet', 'A long enough description here.')`);
  await expectError("anon cannot create a project", `insert into public.projects (slug, title, summary, category_id) values ('x-anon', 'x', 'x', '10000000-0000-0000-0000-000000000001')`);
  await expectError("anon cannot change a setting",
    `update public.website_settings set value = '{"name":"hacked"}' where key = 'studio'`);
  await expectError("anon cannot read profiles", `select * from public.profiles`);
  check("anon sees project media in the public bucket list",
    (await count("select count(*)::int n from storage.buckets where id = 'project-media' and public")) === 1);
  check("anon cannot see enquiry-references bucket as public",
    (await count("select count(*)::int n from storage.buckets where id = 'enquiry-references' and public")) === 0);

  // --- Signed-in client (not admin) --------------------------------------
  await asRole("authenticated", USER);
  check("client sees own profile only",
    (await count("select count(*)::int n from public.profiles")) === 1);
  check("client sees only their own enquiry",
    (await count("select count(*)::int n from public.enquiries")) === 1);
  check("client sees only published projects",
    (await count("select count(*)::int n from public.projects")) === 1);
  await db.query(`update public.profiles set full_name = 'Client Renamed' where id = '${USER}'`);
  check("client can update their own name", true);
  await expectError("client cannot promote themselves to admin",
    `update public.profiles set role = 'admin' where id = '${USER}'`);
  await expectError("client cannot change their email",
    `update public.profiles set email = 'hijack@example.com' where id = '${USER}'`);
  await expectError("client cannot create a project",
    `insert into public.projects (slug, title, summary, category_id) values ('client-try', 'x', 'x', '10000000-0000-0000-0000-000000000001')`);
  await expectError("client cannot read another client's enquiry details via admin tables",
    `insert into public.enquiry_notes (enquiry_id, body) values ((select id from public.enquiries limit 1), 'nope')`);
  await expectError("client cannot upload a project image into the public bucket",
    `insert into storage.objects (bucket_id, name) values ('project-media', 'projects/x.webp')`);

  // --- Other signed-in user -----------------------------------------------
  await asRole("authenticated", OTHER);
  check("other user cannot see the first client's enquiry",
    (await count(`select count(*)::int n from public.enquiries where submitted_by = '${USER}'`)) === 0);
  check("other user sees no profiles except their own",
    (await count("select count(*)::int n from public.profiles")) === 1);

  // --- Admin ---------------------------------------------------------------
  await asRole("authenticated", ADMIN);
  check("admin sees every profile",
    (await count("select count(*)::int n from public.profiles")) === 3);
  check("admin sees every enquiry, including drafts",
    (await count("select count(*)::int n from public.enquiries")) === 2);
  check("admin sees unpublished projects",
    (await count("select count(*)::int n from public.projects")) === 2);
  check("admin sees draft blog posts",
    (await count("select count(*)::int n from public.blog_posts")) === 2);
  await db.query(`update public.enquiries set status = 'in_review' where reference = 'NX-ABC123'`);
  check("admin can change an enquiry status", true);
  await db.query(`insert into public.enquiry_notes (enquiry_id, author_id, body)
                  values ((select id from public.enquiries where reference = 'NX-ABC123'), '${ADMIN}', 'Called, sending a quote.')`);
  check("admin can add an internal note", true);
  await db.query(`insert into public.projects (slug, title, summary, category_id, is_published, published_at)
                  values ('new-project', 'New', 'Fresh project', '10000000-0000-0000-0000-000000000002', true, now())`);
  check("admin can publish a new project", true);
  await db.query(`update public.profiles set role = 'admin' where id = '${OTHER}'`);
  check("admin can promote another user", true);
  await db.query(`update public.profiles set role = 'client' where id = '${OTHER}'`);
  await db.query(`insert into storage.objects (bucket_id, name) values ('project-media', 'projects/aurelia/cover.webp')`);
  check("admin can upload to the public project bucket", true);

  // --- Relationships and cascades -----------------------------------------
  await asRole(null, null);
  await db.exec(`delete from auth.users where id = '${OTHER}'`);
  check("deleting an auth user removes their profile",
    (await count(`select count(*)::int n from public.profiles where id = '${OTHER}'`)) === 0);
  await db.exec(`delete from public.enquiries where reference = 'NX-ABC123'`);
  check("deleting an enquiry removes its notes",
    (await count("select count(*)::int n from public.enquiry_notes")) === 0);
  await db.exec(`delete from public.projects where slug = 'aurelia'`);
  check("deleting a project removes its images",
    (await count("select count(*)::int n from public.project_images where project_id = '20000000-0000-0000-0000-000000000001'")) === 0);

  // --- Indexes ---------------------------------------------------------------
  const idx = await count(`select count(*)::int n from pg_indexes where schemaname = 'public'`);
  check("indexes are created", idx >= 20, `${idx} indexes`);
  // 'Fresh' appears only in the summary of new-project, which is still present here.
  const hits = await count(`select count(*)::int n from public.projects where search_vector @@ plainto_tsquery('english', 'fresh')`);
  const miss = await count(`select count(*)::int n from public.projects where search_vector @@ plainto_tsquery('english', 'guardian')`);
  check("full-text search finds a project by summary word", hits === 1, `${hits} hit(s)`);
  check("full-text search ignores deleted projects", miss === 0, `${miss} hit(s)`);
} catch (e) {
  check("unexpected failure", false, e.message);
}

console.log(results.join("\n"));
console.log(`\n${pass} passed, ${fail} failed`);
await db.close();
process.exit(fail ? 1 : 0);

# NEXORA 3D STUDIO: database schema

This folder holds the Supabase schema only. No Supabase project is connected yet, and no app code reads from the database yet.

## Files

| File | Purpose |
| --- | --- |
| `migrations/20261209000001_core_schema.sql` | Tables, constraints, indexes, triggers, the profile-on-sign-up hook |
| `migrations/20261209000002_rls_policies.sql` | Row Level Security, the `is_admin()` helper, column and table grants |
| `migrations/20261209000003_storage_buckets.sql` | `project-media` (public) and `enquiry-references` (private) buckets and their rules |
| `tests/schema.test.mjs` | Applies the migrations to PGlite (a real Postgres engine) and checks 54 constraint, access and cascade rules |

## Tables

| Table | Who reads it | Who writes it |
| --- | --- | --- |
| `profiles` | Own row, or admin | Auto-created on sign-up. Client edits `full_name`. Only admin changes `role`. |
| `project_categories` | Public | Admin |
| `projects` | Published rows, or admin | Admin |
| `project_images` | Images of published projects, or admin | Admin |
| `services` | Published rows, or admin | Admin |
| `enquiries` | Admin, or the client who submitted it | Server (service role) |
| `enquiry_references` | Admin | Server (service role) |
| `enquiry_notes` | Admin | Admin |
| `blog_categories` | Public | Admin |
| `blog_posts` | Published posts, or admin | Admin |
| `testimonials` | Published rows, or admin | Admin |
| `website_settings` | Public (studio and contact details are public) | Admin |

## Decisions to review

1. **Enquiries are never written from the browser.** The enquiry API route validates and rate-limits the request, then inserts with the service role key. There is no anonymous insert policy, so direct API spam is blocked by the database too.
2. **Admins are granted by hand.** Sign-up always creates a `client` profile. Promote an admin with SQL, for example `update public.profiles set role = 'admin' where email = 'you@example.com';`, run in the Supabase SQL editor.
3. **Role changes are guarded twice.** A column-level grant limits which columns the API can write, and a trigger rejects role changes from any signed-in non-admin.
4. **Enquiry IP addresses are hashed.** The `ip_hash` column stores an HMAC, never the raw address.
5. **Status values:** `new`, `in_review`, `quoted`, `won`, `lost`, `archived`.
6. **Budget values match the form exactly.** The database check constraint uses the same five strings as `src/lib/validation.ts`. If one changes, change both.
7. **Only admins are staff.** There is no editor role yet.

## Apply to a Supabase project

Run the three migrations in order, either:

- **Supabase CLI** (recommended, keeps history):
  ```powershell
  npx supabase link --project-ref <your-project-ref>
  npx supabase db push
  ```
- **SQL editor**: paste each file in order and run it.

Then promote your admin account (see decision 2).

## Run the schema tests

These need no Supabase account. The test stubs the Supabase-only parts (`auth`, `storage`, the `anon` and `authenticated` roles, `auth.uid()`) and runs everything else on real Postgres.

```powershell
node supabase/tests/schema.test.mjs
```

Expected output ends with `54 passed, 0 failed`.

## Not included yet

- Generated TypeScript types (`supabase gen types`), to be added once the project exists.
- Persistent rate limiting. The current API route uses memory, which resets on restart.
- Seed data. The site falls back to `src/lib/site-data.ts` when no database is configured.
- Email triggers. Email is sent from the app, not the database.

## Connect the website

1. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (public reads)
   - `SUPABASE_SERVICE_ROLE_KEY` (enquiry writes, server only)
   - `ENQUIRY_HASH_SECRET` (any long random string)
2. Apply the migrations (see above) and add some content in the Table Editor.
3. Restart the dev or production server.

What changes when the variables are set:

| Area | Without Supabase | With Supabase |
| --- | --- | --- |
| Pages (home, services, portfolio, blog, footer, contact details) | Placeholder content from `src/lib/site-data.ts` | Published rows from the database |
| Enquiry form | Validated and acknowledged, not stored | Saved to `enquiries` with a reference, service link and hashed IP |
| Pricing, FAQ, team, tools, process | Static in `site-data.ts` | Still static (no tables exist for them yet) |

Reads are cached for five minutes (`src/lib/supabase.ts`). If a read fails, the page shows an error message (`src/app/error.tsx`) and logs the cause. Placeholder content is shown only when no database is configured. Note that a database outage during `next build` fails the build, because the portfolio, service and blog pages are generated at build time.

To test the database mappers without a project:

```powershell
$env:NEXT_PUBLIC_SUPABASE_URL="https://abc.supabase.co"; node --conditions=react-server --import tsx supabase/tests/mappers.test.ts
```

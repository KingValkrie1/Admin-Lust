# Admin-Lust

Admin-Lust is the standalone repository for the LustGameMod administration console. It includes the platform source required by the admin app: shared authentication and UI, server-side data access, database types, Supabase migrations, and the public site routes that the admin links to. The admin console lives at `/admin`.

## Admin features

- Dashboard totals for users, account status, admins, personal and universal licenses, catalog size, views, likes, comments, and downloads.
- User search, pagination, account details, access status changes, license ownership, and activity history.
- Personal and universal license generation, search, filtering, assignment, revocation, usage details, and history.
- Game, video, and category management.
- Administrator management, role and permission controls, active sessions, session revocation, and MFA recovery codes.
- Security center, audit history, reports and comment moderation.
- Announcement management with categories, recipients, media, CTA links, scheduling, publishing, archiving, and per-user read state.
- System settings for registration, maintenance, license and authentication policies.
- Server-side permission checks, Supabase RLS, TOTP MFA, login throttling, and audited administrative changes.

## Run locally

Requirements: Node.js 20+ and pnpm.

```sh
pnpm install
cp .env.example .env.local
pnpm dev
```

Open `http://localhost:3000/admin`. The route requires a signed-in administrator. `/admin-preview` is a read-only layout preview; without Supabase, all metrics remain zero and no sample account or activity data is shown.

Configure these environment variables in `.env.local` and the deployment environment:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` only when administrator email invitations need it
- `SUPABASE_JWT_SECRET` only when the matching server-side feature is enabled

Never commit `.env.local` or put server secrets in a `NEXT_PUBLIC_` variable. The copied repository intentionally excludes local environment values and Vercel project credentials.

## Supabase setup

1. Connect the Supabase project used by the LustGameMod application and enable email/password and TOTP authentication.
2. Apply every SQL file under `supabase/migrations` in numeric order. Keep this schema aligned with the production LustGameMod database; this repo does not create a separate database by default.
3. Create a confirmed Auth user for the first administrator.
4. Update the example email in `supabase/bootstrap-admin.sql` to that account and run the bootstrap script once in the Supabase SQL editor.
5. Sign in and complete TOTP enrollment. Save the recovery codes securely.

Administrative actions are checked in server code and in protected database functions. License key values are only shown at generation; stored records and logs use masked key fragments.

## Project map

- `src/app/admin`: dashboard and admin pages
- `src/app/admin-preview`: read-only layout preview with zeroed metrics until Supabase is connected
- `src/components/admin`: admin navigation, forms, tables, MFA, and charts
- `src/features/admin`: server queries, actions, validation schemas
- `src/app/admin/games/[id]`: dedicated game page editor
- `src/lib/supabase`: request-scoped auth/database clients and access checks
- `supabase/migrations`: schema, RLS policies, RPC functions, settings, and audit/security tables

## Deploy a preview

Import the `Admin-Lust` GitHub repository into Vercel with the repository `src` directory as the project root. Add the Supabase environment variables to the Preview environment, then deploy a branch to create a preview URL. The admin route remains protected by the existing login and MFA requirements.


# LingkunganLog

Mobile-friendly web application for one neighborhood head (*kepala lingkungan* / *kepling*) in Lingkungan 3, Perumnas Kerasaan, Kerasaan 1 Sub-district, Pematang Bandar, Simalungun, North Sumatra.

Built by team **Chuaakzz** (Universitas Negeri Surabaya) for **STACK 2026 by GDGoC ITB** (Case 2: *Stronger Communities and Everyday Services*).

## Status

- **Implemented & Verified (Phase 1):** Next.js (App Router) + TypeScript + Tailwind CSS project skeleton, Supabase client helpers (`client.ts`, `server.ts`, `admin.ts`), `.env.example`, `/` placeholder page, and Vercel deployment.
- **Implemented & Verified (Phase 2):** Supabase Postgres schema, strict RLS policies, public RPCs (`list_ticket_categories`, `create_ticket`, `get_ticket_public`), private storage buckets, and synthetic demo seed (`is_demo = true`).
- **Implemented & Verified (Phase 3):** Admin login (`/admin/login`), `@supabase/ssr` session handling (`proxy.ts`), server-side route protection for `/admin/**`, and logout.
- **Implemented & Verified (Phase 4):** Resident report form (`/lapor`) with `list_ticket_categories` RPC, client-side photo compression, server-side Zod + magic-byte validation, private `ticket-photos` upload, and `create_ticket` RPC.
- **Implemented (Phase 5, awaiting manual verification):** Public status lookup (`/status`, `/status/[code]`) powered exclusively by `get_ticket_public`, Indonesian status badges (`Diterima`, `Diproses`, `Selesai`), `Asia/Jakarta` timestamps, status timeline, and new-ticket confirmation banner on `/status/[code]?baru=1`.
- **Planned (Phases 6–7, Semifinal scope):** Admin ticket dashboard and monthly activity logbook.
- **Planned (Phases 8–10, Final Day scope):** Monthly PDF report export, anti-spam & usability polish, and field validation.

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS
- **Backend:** Supabase (Postgres, Auth, Storage) via `@supabase/supabase-js` and `@supabase/ssr`
- **Validation:** `zod`
- **Client-side image compression:** `browser-image-compression`
- **Hosting:** Vercel (Hobby)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only, never expose to client)
   - `NEXT_PUBLIC_APP_NAME` (e.g. `LingkunganLog`)
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Verify lint and production build:
   ```bash
   npm run lint
   npm run build
   ```

## Admin Account Setup

LingkunganLog uses a single admin account (the *kepling*) and never allows public sign-ups.

1. In Supabase Dashboard, go to **Authentication → Sign In / Providers** and turn off **Allow new users to sign up**.
2. Go to **Authentication → Users → Add user** and create the admin account with email + password. Copy the created user's **UID**.
3. Open **SQL Editor** in Supabase and register that user in `public.admins`:
   ```sql
   insert into public.admins (user_id, display_name)
   values ('<ADMIN_USER_UUID>', 'Kepala Lingkungan 3');
   ```
4. Sign in at `/admin/login`. Any Supabase Auth user without a matching row in `public.admins` is rejected and cannot read protected tables. Never commit credentials to the repository.

## AI Assistance

Material AI contributions are logged in [`AI_USAGE.md`](./AI_USAGE.md).

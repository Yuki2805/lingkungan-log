# LingkunganLog

Mobile-friendly web application for one neighborhood head (*kepala lingkungan* / *kepling*) in Lingkungan 3, Perumnas Kerasaan, Kerasaan 1 Sub-district, Pematang Bandar, Simalungun, North Sumatra.

Built by team **Chuaakzz** (Universitas Negeri Surabaya) for **STACK 2026 by GDGoC ITB** (Case 2: *Stronger Communities and Everyday Services*).

## Status

- **Implemented (Phase 1):** Next.js (App Router) + TypeScript + Tailwind CSS project skeleton, Supabase client helpers (`client.ts`, `server.ts`, `admin.ts`), `.env.example`, and `/` placeholder page.
- **Planned (Phases 2–7, Semifinal scope):** Database schema & RLS, admin authentication, resident report form (`/lapor`), public status lookup (`/status`, `/status/[code]`), admin ticket dashboard, and activity logbook.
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

## AI Assistance

Material AI contributions are logged in [`AI_USAGE.md`](./AI_USAGE.md).

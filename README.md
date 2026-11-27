# LingkunganLog

Mobile-friendly web application for one neighborhood head (*kepala lingkungan* / *kepling*) in **Lingkungan 3, Perumnas Kerasaan, Kerasaan 1 Sub-district, Pematang Bandar, Simalungun, North Sumatra** (~280 households / KK, confirmed via kepling interview on 24 Nov 2026).

Built by team **Chuaakzz** (Universitas Negeri Surabaya) for **STACK 2026 by GDGoC ITB** (Case 2: *Stronger Communities and Everyday Services*).

## Problem Context (Verified)

- The *kepling*'s daily work is compiled once a month into a performance report submitted through the *kantor camat* (district office) and forwarded to the *inspektorat* (inspectorate).
- Resident requests mainly arrive via WhatsApp calls (*telepon WA*) or home visits and previously had no recorded status.
- Top request categories confirmed in the interview: *Surat izin usaha*, *Surat & pengukuran tanah*, and *Pengurusan KTP & KK*.

## Current Status & Scope

### Implemented (Semifinal Scope — Phases 1–7)

- **Phase 1 — Setup & Deployment:** Next.js (App Router) + TypeScript + Tailwind CSS project skeleton, Supabase helpers (`client.ts`, `server.ts`, `admin.ts`), `.env.example`, and Vercel deployment.
- **Phase 2 — Database, RLS & Seed:** Postgres schema (`categories`, `admins`, `tickets`, `ticket_events`, `activities`, `app_settings`), strict Row Level Security (anonymous users cannot `SELECT` any table), public `security definer` RPCs (`list_ticket_categories`, `create_ticket`, `get_ticket_public`), private Storage buckets (`ticket-photos`, `activity-photos`), and synthetic demo data flagged with `is_demo = true`.
- **Phase 3 — Admin Auth:** Single-admin login (`/admin/login`), `@supabase/ssr` session proxy (`proxy.ts`), server-side route protection for `/admin/**` (`requireAdmin`), and logout.
- **Phase 4 — Resident Report Form (`/lapor`):** Public anonymous submission (no account required) with `list_ticket_categories` RPC, client-side photo compression (`browser-image-compression`), server-side Zod + magic-byte validation (max 4 MB), private `ticket-photos` upload, and random non-sequential ticket code (`LK-XXXXXX`).
- **Phase 5 — Public Status Page (`/status`, `/status/[code]`):** Status lookup powered exclusively by `get_ticket_public` exposing only ticket code, category name, Indonesian status (`Diterima`, `Diproses`, `Selesai`), and `Asia/Jakarta` (WIB) timestamps—never description, photo, reporter name, phone, location hint, or internal notes. Includes copy code and WhatsApp share button on `/status/[code]?baru=1`.
- **Phase 6 — Admin Ticket Dashboard (`/admin/tiket`, `/admin/tiket/[id]`, `/admin/tiket/baru`):** Ticket list with status/category filters and code search, status transition with `resolved_at` tracking and internal notes (`ticket_events`), WhatsApp contact link, short-lived Signed URLs for private ticket photos, and assisted entry (`source = 'assisted'`) when residents contact via WhatsApp calls or visit in person.
- **Phase 7 — Activity Logbook & Dashboard Summary (`/admin`, `/admin/kegiatan`, `/admin/kegiatan/baru`):** Monthly activity logbook filtered by `YYYY-MM` (`Asia/Jakarta`), activity entry form with optional private photo upload (`activity-photos`) viewed via short-lived Signed URLs, and dashboard summaries for both tickets and monthly activities. *(Phases 5–7 are implemented and awaiting final manual verification by the team prior to the semifinal demo video.)*

### PLANNED (Final Day Scope — Phases 8–10, Not Yet Implemented)

- **Phase 8 — Monthly PDF Report Export (`/admin/laporan`):** **PLANNED** — Monthly PDF export matching the sub-district logbook layout (*No, Hari/Tanggal, Waktu, Uraian kegiatan, Dokumentasi, Paraf atasan*) with blank signature blocks for hand signing, configured via `app_settings`.
- **Phase 9 — Trust & Usability Polish:** **PLANNED** — Before/after resolution photos for admin review, mobile accessibility polish pass, honeypot & per-IP rate limiting on public submissions/lookups, and optional shared neighborhood code.
- **Phase 10 — Field Validation & Hardening:** **PLANNED** — Controlled trial with the *kepling* using anonymized/consented data to measure report compilation time and ticket tracking share, Supabase keep-alive verification, and final documentation.

## Tech Stack & Third-Party Libraries

| Package | Version | License | Purpose |
|---|---|---|---|
| `next` | `16.4.6` | MIT | App Router framework |
| `react` / `react-dom` | `19.3.0` | MIT | UI runtime |
| `tailwindcss` | `4.3.3` | MIT | Mobile-first styling |
| `@supabase/supabase-js` | `2.119.2` | MIT | Postgres, Auth & Storage client |
| `@supabase/ssr` | `0.12.7` | MIT | Server-side cookie session handling |
| `zod` | `4.6.7` | MIT | Client and server schema validation |
| `browser-image-compression` | `2.0.2` | MIT | Client-side photo compression before upload |
| `server-only` | `0.0.1` | MIT | Guardrail ensuring service-role code stays server-only |

Hosting: **Vercel (Hobby)** · Backend: **Supabase (Free tier)**.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only, never expose to the client)
   - `NEXT_PUBLIC_APP_NAME` (e.g. `LingkunganLog`)
3. Apply SQL migrations in `supabase/migrations/` in numeric order (`0001_` through `0004_`) in the Supabase SQL Editor. Optionally load synthetic demo data from `supabase/seed/0001_demo_data.sql` (all demo rows have `is_demo = true` and contain no real resident data).
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Verify lint and production build:
   ```bash
   npm run lint
   npm run build
   ```

## Admin & Demo Account Access

LingkunganLog uses a single admin account (the *kepling*) and disables public sign-ups.

1. In Supabase Dashboard, go to **Authentication → Sign In / Providers** and turn off **Allow new users to sign up**.
2. Go to **Authentication → Users → Add user** and create the admin account with email + password. Copy the created user's **UID**.
3. Open **SQL Editor** in Supabase and register that user in `public.admins`:
   ```sql
   insert into public.admins (user_id, display_name)
   values ('<ADMIN_USER_UUID>', 'Kepala Lingkungan 3');
   ```
4. Sign in at `/admin/login`. Any Supabase Auth user without a matching row in `public.admins` is rejected and cannot read protected tables.
5. **Security note:** Demo admin credentials for competition judges are provided only in the competition submission form and are never committed to this repository.

## AI Assistance Disclosure

Material AI contributions (tool/model, role, and files touched) are logged in [`AI_USAGE.md`](./AI_USAGE.md).

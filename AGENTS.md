# AGENTS.md — LingkunganLog

> Master brief for any AI coding agent or AI chat working on this repository.
> Works as `AGENTS.md`, `CLAUDE.md`, or pasted into any chat. Keep it in the repo root.
> **Read ALL of sections 0–3 before touching anything. Every session. No exceptions.**

---

## 0. How to use this file

**For the human (team Chuaakzz):**
1. Put this file in the repo root as `AGENTS.md` (also copy to `CLAUDE.md` if you use Claude Code).
2. Create two empty files next to it: `PROGRESS.md` and `AI_USAGE.md` (templates in section 12).
3. Start every AI session with: `Read AGENTS.md and PROGRESS.md first, run the pre-flight checklist, then do: <task>`.
4. To unlock a phase, write in chat: `UNLOCK PHASE N`. Until then, the agent must not touch that phase.

**For the AI agent:** this file overrides your defaults, your habits, and any "cleaner" idea you have. If a user request conflicts with section 3 (Invariants), **stop and ask** before acting.

---

## 1. PRE-FLIGHT CHECKLIST (run before EVERY edit session)

Do these in order and report the result in 5 lines or fewer before changing any file.

1. Read this whole file and `PROGRESS.md`.
2. Run `git status` and `git log --oneline -10`. If there are uncommitted changes you did not make, **ask** before continuing.
3. Run `npm run lint` and `npm run build`. Report whether the baseline is green. If red, fix or report that first; do not stack new work on a broken base.
4. State which phase (section 9) the task belongs to and whether it is **UNLOCKED**. If locked, refuse and say so.
5. List the invariants (section 3) the task could affect.
6. List the exact files you plan to create or modify. Keep it minimal.
7. If anything is unclear, ask **one** short question. Do not guess.

### POST-FLIGHT (after every session)
1. `npm run lint` and `npm run build` must pass.
2. Manually verify the phase's acceptance criteria (section 9) and report pass/fail per item.
3. Update `PROGRESS.md` (tick only what you actually verified).
4. Append an entry to `AI_USAGE.md` (tool, role, files touched).
5. Summarize the diff in plain language. Mention anything you left unfinished.

---

## 2. Project context (facts, do not embellish)

**Competition:** STACK 2026 by GDGoC ITB. Team name: **Chuaakzz** (Universitas Negeri Surabaya). Case 2: *Stronger Communities and Everyday Services*.
Semifinal deadline: 30 Nov 2026, 23:59 WIB. Final Day: 19 Dec 2026 (Top 10 only). All written submissions are in English.

**Product:** LingkunganLog is a small, mobile-friendly web app for one *kepala lingkungan* ("kepling", neighborhood head) in Simalungun, North Sumatra: Lingkungan 3, Perumnas Kerasaan, Kerasaan 1 Sub-district, Pematang Bandar (~280 households / KK, confirmed via kepling interview on 24 Nov 2026).

**Problem (verified):** The kepling's work is compiled once a month into a performance report submitted through the *kantor camat* (district office) and forwarded to the *inspektorat* (inspectorate). Resident requests primarily arrive via WhatsApp calls (*telepon WA*) or home visits and have no recorded status.

**Evidence available:**
- One real monthly logbook (October 2026): 22 dated entries with time, activity, photo, and supervisor initial. Majority are recurring nutritious-meal distribution (MBG) to toddlers and pregnant/nursing mothers; the rest are tax (PBB) receipts, welfare surveys, home-renovation assistance, meetings/morning briefing, community work, assisting health cadres.
- Kepling interview (24 Nov 2026, anonymized consent granted): 280 KK; residents mainly contact via WhatsApp calls; top requests are *surat izin usaha*, *surat & pengukuran tanah* (most labor-intensive), and *pengurusan KTP & KK* (referral letter from kelurahan to kecamatan); primary expected benefit is easier monthly performance reporting.

**Users:**
- **Admin = the kepling** (one account). Logs activities, manages tickets, exports the monthly report.
- **Residents = anonymous visitors.** No account, ever. They submit a request and later check status with a ticket code.
- Secondary (read-only, not built in v1): *kantor camat* and *inspektorat* receiving the monthly performance report.

**Known UNKNOWNS. Never invent these:**
- Whether a neighborhood WhatsApp group exists.
- Exact time the kepling spends compiling the monthly report (to be measured, not assumed).

If any text, UI copy, README, or seed data would state one of these as fact, **do not write it**.

---

## 3. INVARIANTS: the foundations. Check these before EVERY edit.

If a change would violate any invariant, **stop and ask the human**. Do not "fix it while you are there."

| # | Invariant |
|---|---|
| I1 | **Scope:** exactly one neighborhood and one admin (kepling). No multi-tenant, no roles beyond `admin`. |
| I2 | **Residents never create accounts or log in.** Public flow uses a link plus a ticket code only. |
| I3 | **Public pages expose only:** ticket code, category name, status, and timestamps. Never description, photo, name, phone, or location hint. |
| I4 | **Anonymous users cannot `SELECT` any table.** They may only call the two public RPCs: `create_ticket` and `get_ticket_public`. |
| I5 | **Service-role key is server-only.** Never `NEXT_PUBLIC_*`, never in client components, never committed. Files that use it start with `import 'server-only'`. |
| I6 | **Ticket status is exactly** `received` → `in_progress` → `done` (DB enum). UI labels in Indonesian: *Diterima*, *Diproses*, *Selesai*. Do not add statuses. |
| I7 | **Ticket codes are random, never sequential.** Format `LK-` + 6 chars from `23456789ABCDEFGHJKMNPQRSTVWXYZ`. |
| I8 | **No AI/ML features in the product (v1).** Categories are a fixed dropdown. |
| I9 | **Language:** user-facing UI is Indonesian (simple words, no jargon). Code, comments, commits, README, and docs are English. |
| I10 | **No real resident data** in the repo, seed files, screenshots, or demo. Demo rows have `is_demo = true`. |
| I11 | **Honesty:** never mark a feature done unless verified. Planned, mocked, or simulated items are labeled as such in README, UI, and `PROGRESS.md`. |
| I12 | **No new dependency, framework, major upgrade, folder restructure, rename, or deletion** without explicit human approval. |
| I13 | **Migrations are append-only.** Never edit an applied migration; add a new numbered file in `supabase/migrations/`. |
| I14 | **Secrets:** `.env.local` is git-ignored. Keep `.env.example` current (names only, no values). |
| I15 | **Mobile-first and accessible:** base font ≥ 16px, tap targets ≥ 44px, high contrast, one column on phones. Many residents are not very tech-savvy. |
| I16 | **Simplicity:** prefer the plainest solution a beginner can read. No premature abstraction. |
| I17 | **Timezone:** store `timestamptz`; display in `Asia/Jakarta`. |
| I18 | **Phase gate:** only work on UNLOCKED phases (section 9). |

---

## 4. Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS only. No component library unless approved. |
| Backend | Supabase (Postgres + Auth + Storage), free tier |
| Supabase client | `@supabase/supabase-js` + `@supabase/ssr` |
| Validation | `zod` (server-side validation is mandatory; client-side is a convenience) |
| Photo compression | `browser-image-compression` (client-side, before upload) |
| Hosting | Vercel (Hobby/free) |
| Package manager | npm. Pin exact versions in `package.json`; do not bump majors. |

> If the team decides to change the stack, that is a human decision recorded in `PROGRESS.md`, not an agent decision.

Environment variables (`.env.example`):
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=      # server only (I5)
NEXT_PUBLIC_APP_NAME=LingkunganLog
```

Commands: `npm run dev`, `npm run lint`, `npm run build`.

Folder layout (follow it; do not reorganize, I12):
```
/app
  /(public)            page.tsx, lapor/, status/, status/[code]/
  /admin               login/, page.tsx, tiket/, tiket/[id]/, tiket/baru/, kegiatan/, kegiatan/baru/, laporan/ (phase 8)
  /api                 only if truly needed
/lib
  supabase/            client.ts, server.ts, admin.ts (service role, server-only)
  validation.ts        zod schemas
  format.ts            date/status label helpers
/supabase/migrations   0001_*.sql, 0002_*.sql ...
/supabase/seed         demo seed (synthetic only)
AGENTS.md  PROGRESS.md  AI_USAGE.md  README.md  .env.example
```

---

## 5. Data model

Create in `supabase/migrations/0001_schema.sql`. After running, the agent must test each statement in the Supabase SQL editor and report errors. Note: `pgcrypto` functions live in the `extensions` schema on Supabase; adjust the path if the editor reports otherwise.

```sql
create type ticket_status  as enum ('received','in_progress','done');
create type category_kind  as enum ('activity','ticket');
create type ticket_source  as enum ('self','assisted');

create table categories (
  id         serial primary key,
  kind       category_kind not null,
  name       text not null,
  sort_order int not null default 0,
  active     boolean not null default true,
  unique (kind, name)
);

create table admins (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  display_name text not null
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

create table tickets (
  id             uuid primary key default gen_random_uuid(),
  code           text not null unique,
  category_id    int  not null references categories(id),
  description    text not null check (char_length(description) between 5 and 1000),
  location_hint  text check (char_length(location_hint) <= 200),
  reporter_name  text check (char_length(reporter_name) <= 100),
  reporter_phone text check (char_length(reporter_phone) <= 20),
  photo_path     text,
  status         ticket_status not null default 'received',
  source         ticket_source not null default 'self',
  is_demo        boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  resolved_at    timestamptz
);

create table ticket_events (
  id          uuid primary key default gen_random_uuid(),
  ticket_id   uuid not null references tickets(id) on delete cascade,
  from_status ticket_status,
  to_status   ticket_status not null,
  note        text check (char_length(note) <= 500),   -- admin-only, never public (I3)
  created_by  uuid references auth.users(id),
  created_at  timestamptz not null default now()
);

create table activities (
  id            uuid primary key default gen_random_uuid(),
  activity_date date not null,
  start_time    time,
  end_time      time,
  category_id   int not null references categories(id),
  description   text not null check (char_length(description) between 3 and 1000),
  photo_path    text,
  is_demo       boolean not null default false,
  created_by    uuid references auth.users(id),
  created_at    timestamptz not null default now()
);

create table app_settings (          -- used for report header in phase 8
  key   text primary key,
  value text not null
);
```

### Categories (provisional, editable via DB without code changes)
- **activity** (from the real October logbook): *Pembagian makanan bergizi (MBG)*, *PBB / pajak*, *Pendataan & survei*, *Pendampingan petugas*, *Rapat & apel*, *Gotong royong*, *Posyandu / kader*, *Bantuan & bedah rumah*, *Lainnya*.
- **ticket** (confirmed via kepling interview, 24 Nov 2026): *Surat izin usaha*, *Surat & pengukuran tanah*, *Pengurusan KTP & KK*, *Lainnya*.

Do not hard-code category names in components. Always read them from the `categories` table.

---

## 6. Security rules (Row Level Security): mandatory

```sql
alter table categories    enable row level security;
alter table admins        enable row level security;
alter table tickets       enable row level security;
alter table ticket_events enable row level security;
alter table activities    enable row level security;
alter table app_settings  enable row level security;

revoke all on categories, admins, tickets, ticket_events, activities, app_settings from anon;

-- admin: full access
create policy admin_all on tickets       for all using (is_admin()) with check (is_admin());
create policy admin_all on ticket_events for all using (is_admin()) with check (is_admin());
create policy admin_all on activities    for all using (is_admin()) with check (is_admin());
create policy admin_all on app_settings  for all using (is_admin()) with check (is_admin());
create policy admin_all on admins        for all using (is_admin()) with check (is_admin());

-- categories: admin full; anon reads only active ticket categories THROUGH the form page server code
create policy admin_all on categories for all using (is_admin()) with check (is_admin());
```

> Note: the public form needs the list of ticket categories. Fetch it **server-side** (service role in a server component or route) or via a small `security definer` RPC `list_ticket_categories()`. **Do not** open `SELECT` on `categories` to `anon` without asking (I4).

### Public RPCs (security definer; granted to `anon`, `authenticated`)

**`create_ticket(p_category_id int, p_description text, p_location_hint text, p_reporter_name text, p_reporter_phone text, p_photo_path text) returns text`**
- Verify the category exists, is active, and has `kind = 'ticket'`. Otherwise raise an error.
- Generate a unique code (I7) with a retry loop. Reference generator:
```sql
create or replace function generate_ticket_code() returns text
language plpgsql set search_path = public, extensions as $$
declare
  alphabet constant text := '23456789ABCDEFGHJKMNPQRSTVWXYZ';
  result text; i int;
begin
  loop
    result := 'LK-';
    for i in 1..6 loop
      result := result || substr(alphabet, 1 + (get_byte(gen_random_bytes(1),0) % length(alphabet)), 1);
    end loop;
    exit when not exists (select 1 from tickets where code = result);
  end loop;
  return result;
end $$;
```
- Insert the ticket (`source = 'self'`, `status = 'received'`) and the first `ticket_events` row. Return **only the code**.

**`get_ticket_public(p_code text) returns jsonb`**
- Returns exactly: `code`, `category` (name), `status`, `created_at`, `updated_at`, `resolved_at`, and a list of `{to_status, created_at}` from events. **Never** `note`, description, photo, name, phone, or location (I3).
- Unknown code: return `null`. Do not reveal whether near-miss codes exist.

### Storage
- Buckets `ticket-photos` and `activity-photos` are **private**.
- Upload happens in a **server action** using the service-role client (I5). Validate MIME (`image/jpeg|png|webp`) and size server-side.
- Vercel serverless request bodies are limited (about 4.5 MB; verify current limit). Compress photos **client-side** to ≤ 1 MB before submit, and reject > 4 MB server-side.
- Admin views photos through **short-lived signed URLs** generated server-side. Never make buckets public.
- Path format: `tickets/{ticket_uuid}/{random}.jpg`, `activities/{activity_uuid}/{random}.jpg`.

### Auth
- Supabase Auth, email + password, **no public sign-up** (disable sign-ups in Supabase settings). The admin account is created manually in the dashboard, then a row is inserted into `admins`.
- Protect every `/admin/**` route (except `/admin/login`) server-side. Do not rely on hidden links.
- Demo credentials go in the proposal/README submission form only, never in the repo.

---

## 7. Routes and pages

**Public (no login)**
| Route | Purpose |
|---|---|
| `/` | Short explanation + two big buttons: *Buat Laporan*, *Cek Status* |
| `/lapor` | Report form (section 8) |
| `/status` | Enter a code, then go to `/status/[code]` |
| `/status/[code]` | Public status page (I3): code, category, status badge, timeline of status changes with times |

**Admin (login required)**
| Route | Purpose |
|---|---|
| `/admin/login` | Email + password |
| `/admin` | Summary: counts per status, latest tickets, latest activities |
| `/admin/tiket` | List with filter by status/category, search by code |
| `/admin/tiket/[id]` | Detail, change status, add internal note, view signed photo URL |
| `/admin/tiket/baru` | **Assisted entry**: kepling files a ticket on behalf of a resident (`source = 'assisted'`) |
| `/admin/kegiatan` | Activity list by month |
| `/admin/kegiatan/baru` | Log an activity: date, start/end time, category, description, optional photo |
| `/admin/laporan` | **Phase 8, LOCKED** until unlocked |

---

## 8. Resident report form (spec)

Fields (keep short):
1. **Kategori** (dropdown, required)
2. **Deskripsi singkat** (required, 5–1000 chars)
3. **Patokan lokasi** (text, optional, e.g. "depan rumah no. 12"; **no GPS**)
4. **Foto** (optional; compress client-side)
5. **Nama** and **Nomor HP** (optional; explain in plain Indonesian why they are optional)

Flow: validate (client + server with zod) → upload photo if any → call `create_ticket` → redirect to `/status/[code]?baru=1` → show the code in large type with a **copy button**, a **share-to-WhatsApp link** (`https://wa.me/?text=...`), and the text "Simpan kode ini untuk cek status."

Errors must be human-readable Indonesian ("Foto terlalu besar, coba foto lain"), never raw database messages.

---

## 9. PHASES

### Phase gate
- **UNLOCKED now:** Phases **1–7** (semifinal scope).
- **LOCKED:** Phases **8–10** (Final Day). Only the human can unlock with `UNLOCK PHASE N`.
- Finish phases in order. Do not start N+1 until N's acceptance criteria are verified.

### Phase 1: Setup and deploy skeleton
- Create the Next.js + TypeScript + Tailwind project; add Supabase client helpers; `.env.example`; `.gitignore` checks; README skeleton; `PROGRESS.md`; `AI_USAGE.md`.
- Deploy to Vercel with env vars set; add a `/` placeholder page.
- **Accept:** `npm run build` passes; the Vercel URL opens on a phone; no secret in git (`git grep -i "service_role"` returns no key values).

### Phase 2: Database, RLS, seed
- Add migrations for section 5 and 6, categories seed, public RPCs, storage buckets.
- Synthetic seed (`is_demo = true`): ~12 tickets in mixed statuses, ~15 activities for one month.
- **Accept (test each, report results):**
  1. As `anon`, `select * from tickets` returns **no rows or an error** (I4).
  2. `create_ticket(...)` returns a code matching `^LK-[2-9A-HJKMNP-TV-Z]{6}$`.
  3. `get_ticket_public('LK-XXXXXX')` returns the allowed fields **only** and `null` for unknown codes.
  4. Two quick calls never return the same code.

### Phase 3: Admin auth
- Login page, session handling with `@supabase/ssr`, server-side route protection, logout, create the `admins` row instructions in README.
- **Accept:** visiting `/admin` logged out redirects to `/admin/login`; a non-admin Supabase user cannot read tickets; logout works.

### Phase 4: Resident report form
- Implement section 8 with photo compression and server-side validation.
- **Accept:** submitting with and without a photo creates a ticket; a > 4 MB file is rejected politely; invalid input shows Indonesian error text; works on a real phone browser; no PII appears in server logs.

### Phase 5: Public status page
- `/status`, `/status/[code]` using only `get_ticket_public`.
- **Accept:** valid code shows status + timeline; invalid code shows a friendly "Kode tidak ditemukan"; page source contains **no** description/name/phone/photo (I3); works without login.

### Phase 6: Admin ticket dashboard
- List, filter, detail, status change (writes `ticket_events` with optional internal note, sets `resolved_at` when `done`), assisted entry (`/admin/tiket/baru`).
- **Accept:** changing a status shows up on the public page; internal notes never appear publicly; assisted ticket has `source = 'assisted'`; photo shows through a signed URL that expires.

### Phase 7: Activity log + semifinal readiness
- `/admin/kegiatan` and `/admin/kegiatan/baru` with month filter; dashboard summary.
- **Semifinal readiness gate (all must pass before filming the video):** demo admin account exists; demo data is loaded and flagged; main flow works end to end on a phone: *kepling logs activity → resident files request → ticket code → status updated → resident sees the new status*.
- Update `README.md` with: what works, what is **planned** (phases 8–10, labeled), setup steps, AI-assistance disclosure.
- **Accept:** a screen recording can show the full flow in under 90 seconds with no errors.

---
#### 🔒 FINAL DAY PHASES (locked until `UNLOCK PHASE N`)

### Phase 8: Monthly report export (PDF)
- `/admin/laporan`: choose month → PDF in the layout of the sub-district logbook: header (office, name, position, period), table with columns *No, Hari/Tanggal, Waktu, Uraian kegiatan, Dokumentasi, Paraf atasan*, approval block.
- The *Paraf atasan* column and signatures are **left blank for hand signing**. Do not fake signatures.
- Report header values come from `app_settings`. Ask the human before choosing a PDF library (I12).
- **Accept:** a month of demo activities exports to a PDF that visually matches the real logbook structure; Indonesian dates; no real resident names.

### Phase 9: Trust and usability polish
- Before/after photo when closing a ticket (private; shown to admin only unless the human decides otherwise, since I3 limits public data).
- Mobile polish pass (I15), loading/empty/error states, simple anti-spam (honeypot field, per-IP rate limit on `create_ticket` and status lookups), optional shared "kode lingkungan" PIN for the form.
- **Accept:** Lighthouse mobile accessibility ≥ 90 on `/lapor` and `/status/[code]`; spam test (rapid submissions) is throttled; empty states render.

### Phase 10: Validation, hardening, documentation
- Real trial with the kepling (using anonymized/consented data): measure minutes to compile a monthly report manually vs. exported; share of tickets with a recorded status.
- Verify Supabase project is not paused; add a keep-alive note to README; backup `.env` values securely.
- README final: setup, demo access instructions (no secrets in repo), known limitations, simulated/unfinished functionality, AI assistance, starting vs. final version, member contributions.
- **Accept:** a fresh clone can run locally from README alone; trial numbers are recorded as measured (never estimated as measured); limitations are listed honestly.

---

## 10. Editing rules for agents

1. **Surgical edits.** Change only what the task needs. No drive-by refactors, reformatting, or renames.
2. **Show your plan before large edits** (more than ~3 files or any schema change) and wait for approval.
3. **Never rewrite a file from memory or from a truncated view.** Read the file, then edit it.
4. **Schema changes only via new migrations** (I13). Never run destructive SQL (`drop`, `truncate`, mass `delete`) without explicit approval.
5. **No `any` shortcuts to silence type errors**; fix the type or ask.
6. **No disabling lint/RLS/validation to "make it work."** If something is blocked by security, report it.
7. **No console logging of personal data** or secrets.
8. **Ask before adding dependencies** (I12) and justify in one line why none of the existing ones suffices.
9. **Small commits** with clear English messages (`feat: ...`, `fix: ...`, `docs: ...`).
10. If you find a bug unrelated to the task, **report it, do not fix it** unless asked.
11. When the same bug fails twice, stop and explain what you tried instead of piling on workarounds.

---

## 11. Honesty and competition rules (these are graded)

- Research findings, test results, user numbers, and progress must be **reported accurately**. Never fabricate evidence or metrics.
- Planned features must not be described as completed functionality. Simulated data and unfinished features are **clearly labeled**.
- Demonstrations use synthetic or properly authorized data only.
- Every material AI contribution is logged in `AI_USAGE.md` and disclosed in the proposal and README.
- Every team member must be able to explain the code they present. Prefer readable code and short comments explaining *why*.
- Third-party libraries and any ready-made templates are listed in README with their licenses.

---

## 12. Templates

**`PROGRESS.md`**
```md
# Progress (update after every session; tick only what you verified)
Last updated: <date> by <human/AI tool>

## Unlocked phases: 1–7   |   Locked: 8–10

- [x] 1 Setup and deploy
- [x] 2 Database, RLS, seed
- [x] 3 Admin auth
- [ ] 4 Resident form
- [ ] 5 Public status page
- [ ] 6 Admin ticket dashboard
- [ ] 7 Activity log + semifinal readiness
- [ ] 8 Monthly PDF report (Final Day)
- [ ] 9 Polish + anti-spam (Final Day)
- [ ] 10 Validation + docs (Final Day)

## Decisions
- <date>: <decision, who decided>

## Known issues / not done
- <item>

## Measured data (only real measurements)
- <metric>: <value>, <how measured>, <date>
```

**`AI_USAGE.md`**
```md
# AI assistance log
| Date | Tool/model | Role (what it did) | Files touched | Human reviewed by |
|---|---|---|---|---|
```

---

## 13. Quick prompts the human can paste

**Start a session**
```
Read AGENTS.md and PROGRESS.md. Run the pre-flight checklist (section 1) and report it in 5 lines.
Then work on Phase <N> only. Show your file plan before editing. Do not touch locked phases.
```

**Unlock Final Day work**
```
UNLOCK PHASE 8. Re-read AGENTS.md sections 3 and 9, run pre-flight, then ask me which PDF library I approve before installing anything.
```

**Review before submitting**
```
Audit the repo against AGENTS.md section 3 (I1–I18). List every violation with file and line. Do not fix anything yet.
```

**Switching to a different AI chat**
```
You are joining an existing project. Do not edit anything yet. Read AGENTS.md (pasted below) and PROGRESS.md,
summarize the invariants in your own words, and tell me what phase we are in. Wait for my instruction.
```

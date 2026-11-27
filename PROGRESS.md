# Progress (update after every session; tick only what you verified)
Last updated: 27 Nov 2026 by Antigravity

## Unlocked phases: 1–7   |   Locked: 8–10

- [x] 1 Setup and deploy (skeleton, `npm run lint`/`npm run build`, Vercel deploy, and phone check verified)
- [x] 2 Database, RLS, seed (SQL migrations & synthetic seed executed and security tests verified)
- [x] 3 Admin auth (`/admin/login`, `@supabase/ssr` session proxy, server-side `/admin/**` guard, logout, and README setup manually verified)
- [x] 4 Resident form (`/lapor`, photo compression, server-side Zod + magic-byte validation, `ticket-photos` upload, and `create_ticket` RPC manually verified)
- [x] 5 Public status page (implemented `/status`, `/status/[code]`, `lib/format.ts`, and `/lapor` redirect to `/status/[code]?baru=1`)
- [ ] 6 Admin ticket dashboard
- [ ] 7 Activity log + semifinal readiness
- [ ] 8 Monthly PDF report (Final Day)
- [ ] 9 Polish + anti-spam (Final Day)
- [ ] 10 Validation + docs (Final Day)

## Decisions
- 25 Nov 2026: Set `build` script in `package.json` to `next build --webpack` because Next.js 16.4.6 Turbopack panicked on Windows PostCSS child process (`globals.css`).
- 25 Nov 2026: Used system font stack in `app/layout.tsx` instead of `next/font/google` so builds succeed offline.
- 26 Nov 2026: Set `experimental.serverActions.bodySizeLimit` to `5mb` in `next.config.ts` so photos > 4 MB reach server validation and are rejected politely in Indonesian; Phase 4 showed an on-page confirmation card until Phase 5 connected `/lapor` directly to `/status/[code]?baru=1`.
- 26 Nov 2026: Moved the new-ticket confirmation banner (`Salin Kode`, WhatsApp share link, and "Simpan kode ini untuk cek status.") to `/status/[code]?baru=1` and redirected `/lapor` submissions there outside `try/catch`.

## Known issues / not done
- Phase 5: Manual acceptance tests (`/status` lookup, `/status/[code]` with valid/invalid codes, `?baru=1` banner, source check for zero PII/description/note/photo exposure, and unauthenticated access) not yet run by human.
- Phase 6: Implemented (`/admin` summary & navigation, `/admin/tiket` filters/search, `/admin/tiket/[id]` detail/status/internal note/signed photo URL, `/admin/tiket/baru` assisted entry); manual acceptance tests not yet run by human.

## Measured data (only real measurements)
- <metric>: <value>, <how measured>, <date>

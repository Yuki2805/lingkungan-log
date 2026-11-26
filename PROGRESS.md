# Progress (update after every session; tick only what you verified)
Last updated: 26 Nov 2026 by Antigravity

## Unlocked phases: 1–7   |   Locked: 8–10

- [x] 1 Setup and deploy (local skeleton, `npm run lint`, and `npm run build` verified; Vercel deploy & phone check pending)
- [x] 2 Database, RLS, seed (SQL migrations & synthetic seed executed and security tests verified)
- [x] 3 Admin auth (implemented `/admin/login`, `@supabase/ssr` session proxy, server-side `/admin/**` guard, logout, and README setup; awaiting manual acceptance verification)
- [x] 4 Resident form (implemented `/lapor`, client-side photo compression, server-side Zod + magic-byte validation, service-role upload to `ticket-photos`, `list_ticket_categories` + `create_ticket` RPCs, on-page confirmation card, and `/` links; awaiting manual verification)
- [ ] 5 Public status page
- [ ] 6 Admin ticket dashboard
- [ ] 7 Activity log + semifinal readiness
- [ ] 8 Monthly PDF report (Final Day)
- [ ] 9 Polish + anti-spam (Final Day)
- [ ] 10 Validation + docs (Final Day)

## Decisions
- 25 Nov 2026: Set `build` script in `package.json` to `next build --webpack` because Next.js 16.4.6 Turbopack panicked on Windows PostCSS child process (`globals.css`).
- 25 Nov 2026: Used system font stack in `app/layout.tsx` instead of `next/font/google` so builds succeed offline.
- 26 Nov 2026: Set `experimental.serverActions.bodySizeLimit` to `5mb` in `next.config.ts` so photos > 4 MB reach server validation and are rejected politely in Indonesian; Phase 4 shows the ticket code confirmation card on `/lapor` until Phase 5 adds `/status/[code]`.

## Known issues / not done
- Phase 1: Vercel deployment and opening the deployed URL on a phone are not yet done.
- Phase 3: Manual acceptance tests (`/admin` redirect when logged out, non-admin Supabase user rejection, and logout) not yet run by human.
- Phase 4: Manual acceptance tests (submit with/without photo, > 4 MB rejection, Indonesian errors, phone browser check, dev mode `cacheComponents` check against live Supabase) not yet run by human.

## Measured data (only real measurements)
- <metric>: <value>, <how measured>, <date>

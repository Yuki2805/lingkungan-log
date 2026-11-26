# Progress (update after every session; tick only what you verified)
Last updated: 26 Nov 2026 by Antigravity

## Unlocked phases: 1–7   |   Locked: 8–10

- [ ] 1 Setup and deploy (local skeleton, `npm run lint`, and `npm run build` verified; Vercel deploy & phone check pending)
- [ ] 2 Database, RLS, seed (SQL migration & seed files authored; awaiting manual execution and acceptance verification in Supabase SQL Editor)
- [ ] 3 Admin auth
- [ ] 4 Resident form
- [ ] 5 Public status page
- [ ] 6 Admin ticket dashboard
- [ ] 7 Activity log + semifinal readiness
- [ ] 8 Monthly PDF report (Final Day)
- [ ] 9 Polish + anti-spam (Final Day)
- [ ] 10 Validation + docs (Final Day)

## Decisions
- 25 Nov 2026: Set `build` script in `package.json` to `next build --webpack` because Next.js 16.4.6 Turbopack panicked on Windows PostCSS child process (`globals.css`).
- 25 Nov 2026: Used system font stack in `app/layout.tsx` instead of `next/font/google` so builds succeed offline.

## Known issues / not done
- Phase 1: Vercel deployment and opening the deployed URL on a phone are not yet done.
- Phase 2: SQL files (`0001_schema.sql`, `0002_rls_and_rpcs.sql`, `0003_storage_and_categories.sql`, `0001_demo_data.sql`) have not been executed or verified in Supabase SQL Editor yet.

## Measured data (only real measurements)
- <metric>: <value>, <how measured>, <date>

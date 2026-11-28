# Deployment & Launch Checklist

Complete every item below before sharing the public URL with comedy clubs, event organizers, and audiences.

## Pre-Deployment Verification
- [x] `npm run lint` (`tsc --noEmit`) passes with zero errors
- [x] `npm run build` (`tsc -b && vite build`) succeeds and splits admin routes into lazy chunks
- [x] Zero `service_role` keys, database passwords, or hardcoded credentials exist in `src/` or Git
- [x] `.env` is excluded via `.gitignore` and only `.env.example` is tracked
- [x] `vercel.json` configures SPA rewrites and HTTP security headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`)

## Supabase Setup Verification (Run on Live Supabase Project)
- [ ] Run `supabase/migrations/001_initial_schema.sql` through `005_security_hardening.sql` in order
- [ ] Confirm `portfolio-media` bucket exists in **Storage** (`public = true`, `5 MB` limit, JPG/PNG/WebP only)
- [ ] Disable public sign-ups in **Authentication** settings
- [ ] Create Shubham's user in **Authentication → Users** and link UUID via `supabase/owner-bootstrap.sql`
- [ ] Run `supabase/tests/rls_security_checks.sql` in SQL Editor and confirm `ALL PHASE 7 RLS SECURITY CHECKS PASSED`

## Post-Deployment Live Verification (After Vercel Deploy)
- [ ] Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Environment Variables
- [ ] Update Supabase **Site URL** and **Redirect URLs** to include `https://<your-domain>/admin/login`
- [ ] Open `/` on mobile (360px–430px) and desktop: verify Hero, About, YouTube embed (`The Punchlines`), Experience timeline, `Catch Me Live` empty/upcoming state, Instagram/YouTube social links, and Booking section
- [ ] Verify Facebook and X remain hidden until valid URLs are enabled
- [ ] Verify `/admin` redirects unauthenticated users to `/admin/login`
- [ ] Sign in as Shubham at `/admin/login` and test:
  - Editing Homepage/About text and seeing immediate updates on `/`
  - Uploading and replacing a photograph in `portfolio-media`
  - Adding/removing a test event and confirming expired dates stay hidden publicly
  - Submitting a test booking inquiry on `/` and reviewing/deleting it in **Contact Settings**
  - Logging out and confirming `/admin/dashboard` is locked again

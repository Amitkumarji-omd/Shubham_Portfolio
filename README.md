# Shubham Pratap Verma — Stand-Up Comedian Portfolio

A mobile-first, dark-themed portfolio website and private owner CMS built for Indian stand-up comedian and content creator **Shubham Pratap Verma**.

- **Public Portfolio (`/`):** Cinematic dark-stage aesthetic (`#111111`, `#1C1C1C`, `#F5F1E8`, `#FF5A1F`) with smooth navigation across Home, About, Comedy (`The Punchlines`), Experience (`Places I've Made People Laugh`), Live Shows (`Catch Me Live`), Social Channels, and Bookings.
- **Private Owner Dashboard (`/admin`, `/admin/login`, `/admin/dashboard`):** Protected by Supabase Auth + PostgreSQL `owner_profile` Row Level Security so only Shubham can edit content, upload/replace photographs, or view booking inquiries.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Framer Motion, Lucide React
- **Forms & Validation:** React Hook Form + Zod
- **Backend:** Supabase (PostgreSQL, Supabase Auth, Supabase Storage, Row Level Security)
- **Hosting:** Vercel + GitHub

---

## 1. Run Locally

### Prerequisites
- Node.js 20+ and npm 10+
- A Supabase project (free tier works cleanly)

### Steps
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the environment template and add your Supabase public credentials:
   ```bash
   cp .env.example .env
   ```
   Edit `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
3. Start the local development server:
   ```bash
   npm run dev
   ```
4. Build and type-check locally:
   ```bash
   npm run lint
   npm run build
   ```

---

## 2. Configure Supabase

Open your Supabase project's **SQL Editor** and run the migration files in exact order:

1. `supabase/migrations/001_initial_schema.sql` — Creates `owner_profile`, `site_settings`, `achievements`, `videos`, `events`, `social_links`, `booking_inquiries`, triggers, indexes, and constraints.
2. `supabase/migrations/002_rls_policies.sql` — Enables Row Level Security and creates `public.is_owner()` + read-only public vs. owner-only write policies.
3. `supabase/migrations/003_storage_bucket.sql` — Creates the `portfolio-media` Storage bucket (`5 MB` limit; JPG, PNG, WebP) with owner-only upload/update/delete policies.
4. `supabase/migrations/004_seed_initial_data.sql` — Seeds Shubham's verified initial biography, open mic milestones, YouTube clip, and confirmed social links (Instagram & YouTube).
5. `supabase/migrations/005_security_hardening.sql` — Enforces `FORCE ROW LEVEL SECURITY`, privilege revocations on `anon`/`authenticated`, and Storage path validation.

### Disable Public Sign-Ups
In Supabase Dashboard:
1. Go to **Authentication → Providers → Email**.
2. Keep **Enable Email provider** turned on.
3. Under **Authentication → Sign In / Providers** (or **User Signups**), **disable public user sign-ups** so strangers cannot register accounts.

---

## 3. Create the Owner Account

1. In Supabase Dashboard, go to **Authentication → Users → Add user → Create new user**.
2. Enter Shubham's email (`shubhampratapjnvbrl00@gmail.com`) and a strong private password, and mark **Auto Confirm User**.
3. Copy the newly created user's **UUID**.
4. Open `supabase/owner-bootstrap.sql`, replace `<AUTH_USER_UUID>` with that UUID, and run it once in **SQL Editor**.
5. *(Recommended)* Run `supabase/tests/rls_security_checks.sql` in **SQL Editor** to verify all public vs. non-owner vs. owner RLS checks pass inside a rolled-back transaction.

---

## 4. Environment Variables

| Variable | Where Used | Secret? |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Frontend & Vercel | Public URL |
| `VITE_SUPABASE_ANON_KEY` | Frontend & Vercel | Public anon key (protected by RLS) |

**Never** place `SUPABASE_SERVICE_ROLE_KEY`, database passwords, or admin passwords in `.env`, `VITE_*` variables, or Git commits.

---

## 5. Deploy on Vercel

1. Push this repository to GitHub (`.env` is ignored by `.gitignore`).
2. Log in to [Vercel](https://vercel.com/) and click **Add New → Project**, then import your GitHub repository.
3. Keep the Vite defaults:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**.
6. After Vercel gives you your `https://your-site.vercel.app` URL, go back to **Supabase → Authentication → URL Configuration** and add:
   - **Site URL:** `https://your-site.vercel.app`
   - **Redirect URLs:** `https://your-site.vercel.app/admin/login` (and `http://localhost:5173/admin/login` for local testing)

---

## 6. Connect a Custom Domain

1. In your Vercel project, go to **Settings → Domains** and add your domain (e.g., `shubhampratapverma.com` and `www.shubhampratapverma.com`).
2. Add the `A` / `CNAME` DNS records shown by Vercel at your domain registrar.
3. Once SSL is active, update **Supabase → Authentication → URL Configuration**:
   - Set **Site URL** to `https://your-custom-domain.com`
   - Add `https://your-custom-domain.com/admin/login` to **Redirect URLs** so password reset emails redirect to your custom domain.

---

## 7. How Shubham Can Edit His Portfolio

1. Open `https://your-domain.com/admin/login` on your phone or laptop and sign in with your owner email and password.
2. Use the dashboard sidebar (or the menu button on mobile):
   - **Dashboard Overview:** See live counts of your videos, achievements, upcoming shows, published sections, and new booking inquiries.
   - **Homepage:** Update your hero headline, subtitle, CTA buttons, and upload your stage hero photo.
   - **About:** Edit your biography, introduction, comedy style, and upload your real profile photograph.
   - **Achievements:** Add, edit, delete, reorder (up/down), or hide/show stage milestones and venue photos.
   - **Videos:** Paste any YouTube link, click **Auto-Fill YouTube Thumb** (or upload a custom thumbnail), mark a video as **Featured**, reorder, or hide/show clips.
   - **Events:** Add upcoming shows with date, time, venue, city, and ticket link. Past show dates are automatically hidden from visitors.
   - **Social Media:** Add your Facebook or X links when ready and check **Show on public portfolio** to make them visible.
   - **Contact Settings:** Update your booking email/phone and view or manage incoming Booking Inquiries (`New`, `Reviewed`, `Archived`).
   - **Website Settings:** Update your site title, Google search SEO title/description, and footer text.
3. Click **Save** after any change — your public portfolio updates immediately.

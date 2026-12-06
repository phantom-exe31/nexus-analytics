# Nexus Analytics

Business intelligence dashboard by Phantom.exe: sales and revenue charts, customer management, product performance, date-range filters and CSV export.

## Two modes
- **Demo mode (default):** no setup. Generates realistic sample data in the browser; nothing is stored.
- **Supabase mode:** real email/password authentication and a Postgres database. Enabled automatically when the two env variables below are set.

## Stack
React, Tailwind CSS v4, Recharts, Supabase, Vite.

## Run locally
```bash
npm install
npm run dev
```

## Connect Supabase
1. Create a free project at supabase.com.
2. SQL Editor: run `supabase/schema.sql`, then `supabase/seed.sql` (once).
3. Authentication → Providers → Email: keep enabled. For a private demo, consider turning off "Allow new users to sign up" and creating your own user under Authentication → Users.
4. Copy `.env.example` to `.env` and paste your Project URL and anon key (Project Settings → API).
5. `npm run dev` and sign in.

The anon key is designed to be public. Security comes from Row Level Security: signed-in users can read, and the browser cannot write. Never put the `service_role` key in this app.

**Important:** the seeded data is fake sample data. Don't load real customer data into a project that allows open sign-ups.

## Deploy (GitHub Pages)
Push to `main`, set Settings → Pages → Source to GitHub Actions. For Supabase mode, add repository **Variables** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Settings → Secrets and variables → Actions → Variables). Without them, the live site runs in demo mode.

## Limits
Orders load up to 1,000 rows per query (Supabase's default page size). For larger datasets, move aggregation into SQL views or add pagination.

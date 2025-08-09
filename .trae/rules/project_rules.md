#cvforge_project

## Project

Name: cvforge
Stack: Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui, framer-motion, react-hook-form, zod, lucide-react, next-themes, **Supabase (SSR)**, **Drizzle ORM**.
Package manager: Yarn. Target: Vercel.

## Design Language

- Primary = Facebook blue (#1877F2) with gradient ramps (e.g., #1877F2 → #6CA8FF).
- Dark mode default; light mode via next-themes.
- Neon/glow aesthetic: gradient text, glass panels, soft noise, glow focus rings.
- Tailwind tokens/utilities to add:
  - CSS vars: `--primary: #1877F2; --primary-foreground: #ffffff;`
  - Utilities: `.bg-primary-gradient` (linear), `.bg-primary-radial` (radial)
  - Effects: `.neon { filter: drop-shadow(0 0 8px rgba(24,119,242,.6)); }`
  - Shadows: `shadow-neon-primary` + ring variants.

## shadcn/ui

Generate: Button, Input, Textarea, Label, Card, Badge, Tabs, Dialog, **AlertDialog**, Sheet, DropdownMenu, Form, Tooltip, Avatar, Skeleton, Toast.
Add custom `Button` variant `"glow"` (gradient border + subtle neon).

## Routing & Structure (app/)

- (marketing)/page.tsx → **Landing** (default).
- (auth)/login/page.tsx → **Login** (UI stub).
- (app)/dashboard/page.tsx → **Dashboard** (manage CVs).
- (app)/builder/page.tsx → **Interactive CV Builder**.
- (app)/onboarding/page.tsx → **Onboarding**.
- (app)/adapt/page.tsx → **Adapt to Job**.
- (app)/profile/page.tsx → **User details**.
- (admin)/admin/waitlist/page.tsx → **Admin / Waitlist**.
- (admin)/admin/users/page.tsx → **Admin / Users** (Supabase Auth directory via Admin API).
- (admin)/admin/contacts/page.tsx → **Admin / Contact Submissions**.
- api/early-access/route.ts → POST waitlist submission.
- api/parse-jd/route.ts → POST mock JD parse.
- api/waitlist/accept/route.ts → POST admin-only (create user + mark accepted).
- api/waitlist/reject/route.ts → POST admin-only (reason required).
- api/contact/route.ts → POST contact submission.
- api/admin/users/invite/route.ts → POST admin-only (send invite).
- api/admin/users/update/route.ts → POST admin-only (update role/metadata).

## Supabase (SSR) & Clients

- Packages: `@supabase/supabase-js`, `@supabase/ssr`.
- ENV:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` (server only)
- Clients:
  - `lib/supabase/client.ts` → browser anon client.
  - `lib/supabase/server.ts` → SSR cookie client via `@supabase/ssr`.

## Drizzle ORM

- Packages: `drizzle-orm`, `drizzle-kit`, `postgres`, `dotenv`, `tsx`.
- ENV: `DATABASE_URL` = Supabase Postgres connection string (recommend `?sslmode=require`).
- Files:
  - `drizzle.config.ts` → dialect `postgresql`, `schema: "./db/schema.ts"`, `out: "./drizzle"`, `dbCredentials: { url: process.env.DATABASE_URL! }`.
  - `db/schema.ts` → Drizzle schema (tables & enums).
  - `db/index.ts` → create a server-only Drizzle instance with `postgres` driver.
- Commands:
  - Generate SQL from schema: `yarn db:generate`
  - Apply migrations: `yarn db:migrate` (or `push:pg` during rapid dev)

## Database: Waitlist (Drizzle schema)

Table `waitlist_submissions`:

- id uuid pk default gen_random_uuid()
- email text not null
- full_name text
- role text
- notes text
- status text not null default 'pending' check in ('pending','accepted','rejected')
- rejection_reason text
- accepted_user_id uuid
- processed_by uuid
- processed_at timestamptz
- created_at timestamptz default now()

**RLS**:

- `INSERT`: allow anon/authenticated (public waitlist form).
- `SELECT` & `UPDATE`: admins only via JWT claim (e.g., `auth.jwt()->>'role' = 'admin'`).

## Database: Contact Submissions (Drizzle schema)

Table `contact_submissions`:

- id uuid pk default gen_random_uuid()
- email text not null
- full_name text
- subject text
- message text not null
- status text not null default 'new' check in ('new','reviewed','closed')
- processed_by uuid
- processed_at timestamptz
- created_at timestamptz default now()

**RLS**:

- `INSERT`: allow anon/authenticated (public contact form).
- `SELECT` & `UPDATE`: admins only via JWT claim (role='admin').

## Admin Dashboard

### /admin/waitlist

- Table of `waitlist_submissions` with **Accept** (Dialog prefilled) and **Reject** (AlertDialog + required reason).
- Accept (server action): `auth.admin.createUser(...)`, then update row → `status='accepted'`, set `accepted_user_id`, `processed_by`, `processed_at`.
- Reject (server action): update row with `status='rejected'` and `rejection_reason`.
- UI: shadcn `Table`, `Dialog`, `AlertDialog`, `Textarea`, `Button`.

### /admin/users

- Server-protected page listing Supabase **Auth users** (email, created_at, last_sign_in, app/user metadata).
- Data source: **Admin API** `auth.admin.listUsers({ page, perPage })` (paginate).
- Row actions (server-only handlers):
  - **Invite** (email) → `auth.admin.generateLink('invite', { email })` or `inviteUserByEmail`.
  - **Update role/metadata** → `auth.admin.updateUserById(userId, { app_metadata / user_metadata })`.
  - (Optional) **Recovery link** via `generateLink('recovery', { email })`.

### /admin/contacts

- Table of `contact_submissions` with actions:
  - **Mark reviewed** → set `status='reviewed'`, `processed_by`, `processed_at`.
  - **Close** → set `status='closed'`, `processed_by`, `processed_at`.
- Filter chips by `status` (new/reviewed/closed), search by email/subject.

**All admin pages**:

- Guarded by **Middleware**: redirect to `/login` when no session or `role !== 'admin'`. SSR client via `@supabase/ssr`.

## Landing Page (must-have)

- **Navbar:** logo “CVForge”, links {Features, How it works, Pricing, FAQ}, **Login**, primary CTA **Get Early Access**.
- **Hero:** headline/subheadline; CTAs (“Try the Builder”, “Get Early Access”); inline Early Access form.
- **Services grid**: Manual Builder, Generate with AI, Onboarding, Adapt JD URL, Region/Format adapters, Dashboard.
- **How it works** (3 steps), **Live preview strip**, **Testimonials**, **Pricing (placeholders)**, **FAQ**, **Footer**.
- Motion: framer-motion stagger/in-view; hover lift + neon glows.

## API (server-only)

- `POST /api/contact` → insert into `contact_submissions`.
- `POST /api/waitlist/accept` → Admin: create user via `auth.admin.createUser` then update waitlist row.
- `POST /api/waitlist/reject` → Admin: update waitlist row with reason.
- `POST /api/admin/users/invite` → Admin: invite or generate invite link.
- `POST /api/admin/users/update` → Admin: update user (role/metadata).
  All endpoints validate with Zod and **must** run server-side; never expose the `service_role` key.

## Forms & Validation

- RHF + Zod for Early Access, Onboarding, Builder, Adapt-to-job URL, Admin Accept/Reject, Contact form.

## Perf & Quality

- RSC-first; `next/dynamic` for heavy client bits; `next/image` for media.
- Desktop Lighthouse ≥ 90 perf/accessibility.

## Testing

- Playwright:
  - Landing renders + Early Access submits.
  - Admin: waitlist table renders; Accept creates user & marks accepted; Reject requires reason & marks rejected.
  - Admin: users list paginates; invite/update endpoints respond.
  - Admin: contacts table transitions (new → reviewed → closed).

## README

- Document Yarn scripts, Drizzle commands, ENV (`DATABASE_URL`, Supabase keys), and how to swap mocks for real AI/auth/DB later.

# Yogi Winata | Personal Portfolio

A full-stack personal portfolio: a public website plus a private admin CMS, where every piece of public content (profile, skills, projects, experience, education, certificates, links) is stored in a database and edited from the browser, without touching code.

Built as a learning project and as proof of full-stack skills: frontend, backend, database, authentication, server logic, deployment, and cloud services, all running on free tiers.

- **Live site:** `<https://yogiarta-portfolio.vercel.app/>`
- **Author:** Kadek Yogiarta Adi Winata ("Yogi Winata"), Informatics student at Universitas Udayana

---

## Table of contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Architecture](#architecture)
4. [Project structure](#project-structure)
5. [Database schema](#database-schema)
6. [Getting started](#getting-started)
7. [Environment variables](#environment-variables)
8. [Scripts](#scripts)
9. [Testing and CI](#testing-and-ci)
10. [Deployment](#deployment)
11. [Security](#security)
12. [Performance and SEO](#performance-and-seo)
13. [Design decisions and lessons learned](#design-decisions-and-lessons-learned)
14. [How it was built](#how-it-was-built)
15. [Roadmap](#roadmap)

---

## Features

### Public site

- **Sections:** Hero, About, Skills (grouped by category), Projects, Experience / Organizations, Education, Certificates and Achievements, Contact, social links, CV download.
- **Projects:** a featured selection on the landing page, a full `/projects` page, and a detail page per project with a case-study layout: Markdown body, an "On this page" table of contents, facts strip, image gallery with a lightbox, and previous/next project cards.
- **Motion:** scroll-reveal animations, a scroll progress bar, a floating navbar that hides while scrolling down, and an active-section marker in the menu. The navbar and progress-bar animations have `prefers-reduced-motion` fallbacks.
- **Light and dark themes.**
- **SEO:** per-page metadata with a `Page | Yogi Winata` title template, Open Graph and Twitter cards (image chosen in the admin), `sitemap.xml`, `robots.txt`, and a themed 404 page.

### Admin CMS (`/admin`)

- **Authentication:** a single admin account (no registration, roles, or OAuth), session cookie, login rate limiting.
- **Content management:** profile (hero, about, contact, SEO), media library, skills and technologies, projects, experience, education, certificates, achievements, and social links.
- **Projects:** draft/publish, featured flag, manual ordering, technology tags, gallery with captions, Markdown description with a live preview and a one-click case-study template.
- **Media:** JPG/PNG/WebP images (resized in the browser before upload) and PDFs, stored in Vercel Blob with size and type limits.
- **Settings:** change password, sign out other devices, download a full JSON backup, refresh the site cache, and a system overview (record counts, media and database size).
- **UX:** toast notifications, discard buttons next to save buttons, unsaved-changes warning in the project form, confirmation dialogs for deletes, dialogs that do not close on an outside click.

---

## Tech stack

| Area | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack, Cache Components) |
| Language | TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui (Base UI) |
| Fonts | Bricolage Grotesque (headings), Instrument Sans (body), JetBrains Mono (code) |
| Database | PostgreSQL on Neon |
| ORM and migrations | Drizzle ORM and drizzle-kit |
| File storage | Vercel Blob |
| Validation | Zod |
| Auth | Signed JWT session cookie (HS256), bcrypt password hashing |
| Tests | Vitest |
| Tooling | pnpm, ESLint, Prettier, GitHub Actions |
| Hosting | Vercel (Hobby plan) |

Everything runs on free tiers: Vercel Hobby, GitHub, Neon free, Vercel Blob.

---

## Architecture

```mermaid
flowchart LR
    V[Visitor] --> P[Public pages]
    P --> C[(Cache: tag 'site')]
    C -->|miss| Q[public-queries]
    Q --> DB[(Neon Postgres)]
    A[Admin] --> S[Server Actions]
    S --> DB
    S -->|updateTag 'site'| C
    S --> B[(Vercel Blob)]
```

- **Reads for the public site** go through `src/lib/public-queries/*`, which use `"use cache"` with `cacheLife("hours")` and `cacheTag("site")`. Pages are fast and mostly served from cache.
- **Writes** are Server Actions (`src/actions/*`). Each action checks the admin session, validates input with Zod, writes to the database, then calls `updateTag("site")` so the admin sees their own changes immediately on the public site.
- **Admin pages** read fresh data per request (`src/lib/admin-queries/*`) behind a session check, inside Suspense boundaries with `loading.tsx` skeletons so navigation stays responsive.
- **Files** are uploaded to Vercel Blob; the database stores only metadata (URL, pathname, size, dimensions, alt text).

---

## Project structure

```text
src/
  app/
    (site)/              public site: home, /projects, /projects/[slug], 404
    admin/               login and the protected admin area
    robots.ts            robots.txt (blocks /admin, links the sitemap)
    sitemap.ts           sitemap.xml (home, /projects, published projects)
  actions/               Server Actions, one file per domain
  components/
    site/                public components (hero, navbar, project cards, gallery, ...)
    admin/               admin components (forms, managers, toast, ...)
    ui/                  shadcn/ui primitives
  db/                    Drizzle client and schema
  lib/
    auth/                password hashing, session, rate limit, requireAdmin
    public-queries/      cached reads for the public site
    admin-queries/       reads for the admin area (including backup and system info)
    validators/          Zod schemas
scripts/                 CLI helpers: create admin, reset password, seed, checks
tests/unit/              unit tests for pure logic
```

---

## Database schema

Main tables: `admins`, `login_attempts`, `profile` (a single-row table), `social_links`, `skill_categories`, `technologies`, `projects`, `project_technologies`, `project_media`, `media`, `experiences`, `education`, `certificates`, `achievements`.

```mermaid
erDiagram
    profile ||--o| media : "avatar / cv / og image"
    projects ||--o{ project_technologies : has
    technologies ||--o{ project_technologies : used_in
    projects ||--o{ project_media : gallery
    media ||--o{ project_media : appears_in
    projects }o--o| media : thumbnail
    technologies }o--o| skill_categories : grouped_by
    certificates }o--o| media : file
```

Notes:

- `profile` is constrained to a single row.
- `projects` ↔ `technologies` is many-to-many, so a technology is reusable across projects and the Skills section.
- Media references use `ON DELETE SET NULL`, except gallery items, which use `RESTRICT` so an image in use cannot be deleted by accident.
- Ordering (`sort_order`) and visibility (`is_visible`) are indexed on the tables that need them.

---

## Getting started

### Prerequisites

- Node.js (LTS) and [pnpm](https://pnpm.io)
- A [Neon](https://neon.tech) Postgres database
- A [Vercel Blob](https://vercel.com/docs/vercel-blob) read/write token

### Setup

```bash
git clone <[repo-url](https://github.com/Yogiarta714/yogiarta-portfolio.git)>
cd yogiarta-portfolio
pnpm install

cp .env.example .env.local     # then fill in the values (see below)

pnpm db:migrate                # apply migrations
pnpm seed:admin                # create the admin account (interactive)
pnpm dev                       # http://localhost:3000
```

Sign in at `http://localhost:3000/admin/login`.

Optional, **development database only**:

```bash
pnpm seed:content              # sample content for local development
```

> `seed:content` must never be run against production.

---

## Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Pooled Postgres connection string (used by the app) |
| `DATABASE_URL_UNPOOLED` | Direct connection string (used by migrations and CLI scripts) |
| `AUTH_SECRET` | Secret for signing session tokens. Generate one per environment: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob token |
| `NEXT_PUBLIC_SITE_URL` | Public site URL for canonical links, sitemap, and OG tags. Optional on Vercel (falls back to the production URL) |

Local files and what they are for:

| File | Used by |
|---|---|
| `.env.local` | Local development |
| `.env.test.local` | Test database (`pnpm db:migrate:test`) |
| `.env.production.local` | Only the `:prod` helper scripts (migrate and admin management on production) |

**Never commit any `.env*` file other than `.env.example`.** Use a separate database branch, a separate Blob store, and a different `AUTH_SECRET` for each environment.

---

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` / `build` / `start` | Next.js development, production build, production server |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Generate route types, then `tsc --noEmit` |
| `pnpm test` / `test:watch` | Vitest |
| `pnpm format` | Prettier |
| `pnpm check` | Format, lint, typecheck, build, and test in one go |
| `pnpm db:generate` | Generate a migration from schema changes |
| `pnpm db:migrate` | Apply migrations (dev) |
| `pnpm db:migrate:test` / `db:migrate:prod` | Apply migrations to the test / production database |
| `pnpm db:studio` | Drizzle Studio |
| `pnpm db:check` / `blob:check` | Connectivity checks for the database and Blob |
| `pnpm seed:admin` / `seed:admin:prod` | Create the admin account (refuses if one exists) |
| `pnpm admin:set-password` / `:prod` | Reset the admin password from the terminal |
| `pnpm seed:content` | Sample content (**development only**) |

---

## Testing and CI

- Unit tests (Vitest) cover pure logic: scroll behavior, image optimization rules, Markdown table of contents, the project template, password-change validation, and byte formatting.
- A separate `test` database branch is available for database-backed tests.
- **GitHub Actions** runs `pnpm lint`, `pnpm typecheck`, and `pnpm test` on every pull request and on pushes to `main`. The production build runs on Vercel, so CI needs no database credentials.

---

## Deployment

Hosted on **Vercel**, with Neon and Vercel Blob as managed services.

**Environments**

- The Neon project has separate branches: `production`, `dev`, and `test`.
- Production uses its own Blob store and its own `AUTH_SECRET`.
- Production variables are scoped to the Production environment only.

**First deployment, in this order** (the build reads the database, so it must be ready first):

1. Create the production database branch and apply migrations: `pnpm db:migrate:prod`
2. Create the admin account: `pnpm seed:admin:prod` (check that the printed host is the production endpoint)
3. In Vercel: import the repository, connect the production Blob store, set `DATABASE_URL` and `AUTH_SECRET` for Production
4. Deploy, then sign in to `/admin` and add content

**After deploying**

- Verify `/sitemap.xml` and `/robots.txt` show the production URL.
- Check the Open Graph preview by sharing the URL.
- Run PageSpeed Insights on the live URL.
- Download a JSON backup from **Settings** after entering real content.

---

## Security

- **Single admin**, created from the command line. There is no public sign-up.
- **Passwords** are hashed with bcrypt (cost 12). Login always compares against a dummy hash when the email is unknown, to reduce user enumeration through timing.
- **Sessions** are signed JWTs in a cookie. Each admin row has a `session_version`; changing the password or choosing "sign out other devices" bumps it and invalidates every older session.
- **Rate limiting** on login (and on password-change attempts), keyed by a hashed client IP.
- **Authorization is checked in every Server Action** and in the backup download route, not only in the layout.
- **Input validation** with Zod on the server for every mutation; uploads are checked by type and size.
- **Admin pages** are `noindex` and disallowed in `robots.txt`.
- **Backups** exclude the admin table and password hash.
- No secrets in the repository; production credentials are never used locally.

---

## Performance and SEO

- **Images** use `next/image` (through a small wrapper) for Vercel Blob URLs, with explicit `sizes`, and `eager` loading plus high fetch priority for above-the-fold images to improve LCP.
- **Caching:** public data is cached with tags and refreshed on demand after every admin change.
- **SEO:** metadata template, Open Graph/Twitter cards, sitemap, robots, canonical base URL from `NEXT_PUBLIC_SITE_URL`.
- **Lighthouse** (local production build, mobile simulation with Slow 4G, before deployment):

  | Page | Performance | LCP |
  |---|---|---|
  | Home | 94 | 3.0 s |
  | `/projects` | 95 | 2.9 s |
  | Project detail | 94 | 3.1 s |

  Desktop scored around 100, and accessibility reached 100 on `/projects`. These numbers are from a local build; re-measure on the deployed URL.

---

## Design decisions and lessons learned

- **Next.js full-stack on Vercel with Neon and Blob** instead of a separate API: fewer moving parts, and everything fits the free tiers.
- **Single admin, no roles:** the CMS has exactly one user, so registration, password reset by email, and OAuth would only add attack surface.
- **Content in the database, not in files:** the owner edits everything from the browser; the schema (many-to-many technologies, gallery, ordering) is built for long-term reuse.
- **`revalidatePath` was not enough with Cache Components.** After saving in the admin, the public site kept showing old text. The fix was tagging cached reads (`cacheTag("site")`) and calling `updateTag("site")` in every content-changing Server Action.
- **Dynamic routes and Cache Components:** reading `params` must happen inside `<Suspense>`. A side effect is that an unknown project slug streams and returns HTTP 200 (with `noindex`) instead of a hard 404; this was accepted as a trade-off. Unknown top-level paths still return 404.
- **Instant-navigation validation:** admin pages need their own `loading.tsx` per segment so navigation shows a skeleton immediately.
- **Honest verification:** logic that is pure TypeScript is covered by unit tests; behavior that depends on the browser, database, or hosting was checked manually.

---

## How it was built

The project was developed step by step, with a working checkpoint after each stage:

1. **Discovery and PRD:** goals, audience, scope, constraints (free tier, single admin, content editable from the admin).
2. **Architecture decision:** comparison of stacks, then Next.js + TypeScript + Neon + Drizzle + Vercel Blob.
3. **Visual direction and mockups:** several directions explored, then a warm dark palette ("Senja Kintamani") with an extra accent, a hybrid motion level, and a calmer neutral style for the admin.
4. **Database and auth:** schema, migrations, seeding, session handling, rate limiting.
5. **Admin CRUD:** profile, media, skills, projects with gallery, and career data (experience, education, certificates, achievements, social links).
6. **Public site:** landing page sections, `/projects`, and project detail pages, reading from cached queries.
7. **Polish:** SEO metadata, sitemap and robots, themed 404, scroll progress, adaptive navbar, `next/image`, a redesigned project detail page, accessibility fixes, Lighthouse measurement.
8. **Admin refinements:** Markdown preview and case-study template, toasts, discard buttons, the Settings page.
9. **Deployment:** production database and Blob, environment separation, first deploy, and real content entry.

---

## Roadmap

- Analytics (Vercel Web Analytics first) and a short privacy note
- Custom domain and updating `NEXT_PUBLIC_SITE_URL`
- Restore from a JSON backup (export exists, import does not)
- Contact form (currently contact is via links only)
- Optional bilingual content (Indonesian and English)
- Monitoring and uptime checks

---

## Acknowledgements

Design inspiration: Brittany Chiang (layout ideas) and Rauno Freiberg (micro-interactions). The final layout and visual identity are original.

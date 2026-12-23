# Nihongo Path (Japanese Self-Study Platform)

A Japanese self-study platform built with Next.js and Supabase, from the first kana characters to JLPT-oriented practice. The current version is a learning prototype, not an official JLPT course or a validated readiness assessment.

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS + lucide-react + Recharts
- Supabase (Auth, Postgres)
- Drizzle schema + SQL migrations
- Zod validation
- React Query
- Vitest + Playwright smoke tests
- pnpm

## Quick start: try the Kana trainer without an account

Requirements: Node.js 20.19+ (CI uses Node.js 20) and pnpm 10 or newer.

```bash
git clone https://github.com/imnothoan/Japanese-N1.git
cd Japanese-N1
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000), then select **Try Kana without an account**. The trainer supports all 46 basic hiragana and 46 basic katakana, provides feedback, and counts distinct correct answers. The no-account trainer keeps progress and missed characters in local browser storage when available, lets you review mistakes by script, and provides a reset option. Nothing from this guest practice is sent to the backend.

The included data is a small starter fixture. Additional learning modules need a test Supabase project; they are not a complete N1 question bank.

## Standalone web demo

To build the Kana trainer as a static website (without Next.js, Supabase, authentication, API keys, or a backend):

```bash
pnpm demo:build
pnpm demo:preview
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). The build produces `demo-dist/` with relative asset URLs and project and dependency notices. It can be served by a static host under a repository subpath. The demo shares the same Kana trainer and practice logic as the full application. It provides English and Vietnamese interfaces, remembers the selected language locally, and preserves guest practice progress when switching languages. No guest learning records are sent to a backend. The demo is not a full deployment of the JLPT platform.

Browser verification: `pnpm demo:test` after installing Playwright Chromium.

For the repository maintainer, the included **Publish Kana demo to GitHub Pages** workflow is manual, runs from `main` only, and uploads only the static `demo-dist/` output. To publish it, first enable GitHub Actions under Settings → Pages → Source. Then run the workflow on `main`. No database keys, API credentials, real learner data, or paid runners are required. The workflow is intentionally not triggered automatically by every code change.

## Set up database-backed features

Use a disposable development Supabase project rather than a production or shared classroom database. Fill in your own project values in `.env.local`; never commit private keys. Keys named `NEXT_PUBLIC_*` are browser-visible. Server-only keys must remain server-only.

### Required env

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DATABASE_URL`
- `UPSTASH_REDIS_REST_URL` (optional, production rate limit backend)
- `UPSTASH_REDIS_REST_TOKEN` (optional, production rate limit backend)

## Database

For a fresh disposable Supabase project, apply the two checked-in SQL migrations in the following order and then seed the small fixture. Either use the project's SQL editor, or set the `DATABASE_URL` environment variable in your shell and use the PostgreSQL client:

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/migrations/0001_initial.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/migrations/0002_hardening_release.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/seed.sql
```

Check that anonymous sign-ins are enabled in your disposable project if you want to exercise onboarding. The existing Drizzle schema scripts are developer tools, not a replacement for the checked-in migrations and their access policies. Do not run schema pushes against a shared or production database. Full database integration still needs a separate end-to-end verification.

## Scripts

- `pnpm dev`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm test:e2e` (first run: `pnpm exec playwright install chromium`)
- `pnpm db:migrate`
- `pnpm db:seed`

## Architecture

- `src/app/*`: product pages and API routes
- `src/lib/*`: env, Supabase clients, SRS engine, validators, rate limit, auth helper
- `src/components/*`: shell and module UI
- `supabase/*`: migration + seed
- `scripts/import-content.mjs`: N3/N2/N1 import prep
- `data/sources/content-sources.json`: open-license source manifest
- `data/reports/*.json`: normalization validation reports

## Recent capabilities

- Multi-tier adaptive onboarding placement with CEFR/JLPT mapping feedback
- Analytics skill progress cards per module with JLPT ↔ CEFR level breakdown
- Import pipeline quality gate for open-license validation and quality scoring

## Troubleshooting

- 401 in API routes: ensure user is signed in anonymously or with magic link.
- Zod env parse error: missing env values in `.env.local`.
- Empty module pages: run migrations and seed against your Supabase DB.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the local checks, contribution process and content-provenance requirements. See [SECURITY.md](SECURITY.md) before disclosing a security issue.

## License and third-party content

The project's original software and associated original technical documentation are licensed under the [MIT License](LICENSE). Third-party data, language-learning materials, media, dependencies, and their notices are not relicensed under MIT. They retain their respective licenses and attribution requirements; consult the [content source manifest](data/sources/content-sources.json) and the original source before redistributing individual content assets. Where a source license or attribution is uncertain, do not redistribute that material until it has been verified.

## Maintenance

This repository was reopened on 2026-12-23 after a period of archival. Initial maintenance priorities are reproducing the local setup, verifying data licenses and attribution, running the existing test suite, and documenting fixes. Issues and contributions are welcome; please include reproduction steps and avoid sharing personal learning records, credentials, or other sensitive data.

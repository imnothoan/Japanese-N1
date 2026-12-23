# Contributing to Nihongo Path

Thanks for considering a contribution. This is an early-stage Japanese learning project. Useful contributions include corrections to Japanese examples, accessibility improvements, reliable installation, test coverage, or small well-scoped features.

## Start locally

Follow the [quick start](README.md). You can practice basic kana without an account. For account features, use a development Supabase project you control, with your own test credentials and synthetic data. Do not run experiments against any shared or live installation.

Before opening a pull request:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

The default browser smoke tests check basic pages and local Kana practice; they do not establish full database integration, grading validity or production readiness. If you test a database-backed change, document the isolated setup and which scenarios you confirmed.

## Reviewable changes

- Prefer one focused change per PR with reproduction steps, expected behavior and test evidence.
- Describe any limitations honestly. Avoid screenshots containing accounts, private learning records or credentials.
- New Japanese study content needs a traceable source, item-level authorship, exact license and attribution. Check [the data attribution guide](docs/attribution.md). Do not copy commercial JLPT questions or unverified media.
- First-party software contributions are under the project's [MIT license](LICENSE); third-party materials retain their own licenses.
- Use the [security policy](SECURITY.md) for security issues rather than publicly posting credentials or sensitive reproduction data.

Small fixes, reproducible bug reports, and documentation corrections are all welcome.

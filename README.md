# Headless Commerce

[![CI and GitHub Pages](https://github.com/danielemasone/headless-commerce/actions/workflows/ci-pages.yml/badge.svg?branch=master)](https://github.com/danielemasone/headless-commerce/actions/workflows/ci-pages.yml)
[![Coverage](https://img.shields.io/endpoint?url=https%3A%2F%2Fdanielemasone.github.io%2Fheadless-commerce%2Fcoverage-badge.json)](https://danielemasone.github.io/headless-commerce/coverage/)

Static headless commerce frontend built with **Next.js App Router**, **strict TypeScript**, **Tailwind CSS**, **Vitest**, **Playwright**, **TypeDoc**, and **GitHub Pages**.

The project is intentionally frontend-only: product data is local, cart state is persisted in `localStorage`, checkout is simulated in the browser, and the production deployment requires no server runtime.

## Live

- Demo: https://danielemasone.github.io/headless-commerce/
- Guide: https://danielemasone.github.io/headless-commerce/guide/
- Engineering: https://danielemasone.github.io/headless-commerce/engineering/
- Coverage: https://danielemasone.github.io/headless-commerce/coverage/
- Docs: https://danielemasone.github.io/headless-commerce/docs/

## Why This Project Exists

Most portfolio commerce demos stop at a product grid. This project focuses on the parts that matter in real frontend work:

- conversion-oriented catalog UX
- accessible cart interaction
- static deployment constraints
- predictable state management
- automated tests and coverage gates
- generated technical documentation
- CI/CD suitable for a public portfolio project

## Features

- Product catalog with search, filters, sorting, reset state, and result count.
- Static product detail pages generated from local product data.
- Accessible cart drawer with persistence, quantity controls, formatted subtotal, focus management, and `aria-live` updates.
- Dark mode with persisted user preference and `prefers-color-scheme` fallback.
- Mock checkout flow with success and failure states.
- Public guide, engineering notes, coverage report, and TypeDoc reference published with GitHub Pages.
- Base path aware routing and assets for project-page deployment.

## Tech Stack

- Next.js App Router with static export
- React
- TypeScript strict mode
- Tailwind CSS
- Vitest
- React Testing Library
- Playwright
- TypeDoc
- ESLint
- Prettier
- GitHub Actions
- GitHub Pages

## Static Export Constraints

The app is designed for GitHub Pages and uses:

- `output: "export"`
- `images: { unoptimized: true }`
- `trailingSlash: true`
- optional `basePath` and `assetPrefix` from `NEXT_PUBLIC_BASE_PATH`

For this repository deployment:

```bash
NEXT_PUBLIC_BASE_PATH=/headless-commerce
```

Metadata defaults to the public GitHub Pages origin. For a fork or custom domain,
set `NEXT_PUBLIC_SITE_URL` to its public URL; only its origin is used, while
`NEXT_PUBLIC_BASE_PATH` supplies the deployment path once.

The build also copies nested Next.js segment payloads to their expected flat
filenames when present ([upstream Windows export issue](https://github.com/vercel/next.js/issues/85374)).
This keeps prefetching functional on static hosts without preview-server rewrites.

Because the app is statically exported, it does not use:

- API routes
- Server Actions
- SSR runtime
- private server-side secrets
- Next.js image optimization server

## Getting Started

```bash
npm ci
npm run dev
```

Build the static site:

```bash
npm run build
```

Run E2E tests against the generated static export:

```bash
npx playwright install chromium
npm run build
npm run test:e2e
```

Run the full validation pipeline:

```bash
npm run ci
```

## Available Scripts

| Command                  | Description                               |
| ------------------------ | ----------------------------------------- |
| `npm run dev`            | Start local development                   |
| `npm run build`          | Build the static export                   |
| `npm run start`          | Serve the generated `out/` folder locally |
| `npm run lint`           | Run ESLint                                |
| `npm run format:check`   | Check formatting                          |
| `npm run typecheck`      | Run TypeScript validation                 |
| `npm run test`           | Run unit/component tests                  |
| `npm run test:coverage`  | Run tests with coverage                   |
| `npm run test:e2e`       | Run Playwright tests                      |
| `npm run docs`           | Generate TypeDoc documentation            |
| `npm run expose:reports` | Publish reports and the coverage badge    |
| `npm run ci`             | Run the complete CI validation flow       |

## Quality Gates

`npm run ci` runs:

```bash
npm run format:check
npm run lint
npm run typecheck
npm run test:coverage
npm run docs
npm run build
npm run expose:reports
npm run test:e2e
node scripts/assert-static-export.mjs
```

Coverage thresholds:

| Metric     | Minimum |
| ---------- | ------: |
| Statements |     80% |
| Branches   |     75% |
| Functions  |     80% |
| Lines      |     80% |

The test suite covers cart state, cart persistence, formatting utilities, routing helpers, product search/filter/sort, dark mode behavior, checkout mock, product cards, filters, cart controls, and the cart drawer.

## Accessibility checks

Playwright runs axe against the storefront and representative cart and checkout states in both themes. Browser tests also exercise keyboard focus, 320 CSS px reflow, forced colors and reduced motion. Run `npm run build` and `npm run expose:reports` before `npm run test:e2e` to verify the export locally.

For manual review, navigate from the skip link through catalog reset, the modal cart and checkout retry using only the keyboard. Check focus at 200% zoom and narrow widths, then confirm announcements with a screen reader. Automated results cover the tested pages and states. The generated TypeDoc and coverage reports have their own markup and themes.

## CI/CD

GitHub Actions runs the quality gates before uploading `out/`. Pushes to the default branch deploy through the `github-pages` environment, with deployment permissions scoped to the deploy job.

After deployment, the **Verify published GitHub Pages** job checks the public routes, generated reports, a real HTTP 404, and the published coverage badge against the badge from the same build. Its result appears separately from deployment.

[CodeQL Advanced Setup](.github/workflows/codeql.yml) runs independently of CI and deployment on pushes to `master`, pull requests targeting `master`, and manual dispatch. It uses the default queries to scan JavaScript and TypeScript source and GitHub Actions workflows in parallel. Findings appear in [Code scanning](https://github.com/DanieleMasone/headless-commerce/security/code-scanning).

Dependency updates are manual. During maintenance, review the full `npm audit` report for known vulnerabilities in application and development dependencies.

## Documentation

Public documentation is intentionally split by audience:

- `/guide/`: user-facing guide for catalog, cart, checkout mock, dark mode, and static limitations.
- `/engineering/`: technical quality, CI/CD, accessibility, coverage, E2E scope, and architecture trade-offs.
- `/docs/`: generated TypeDoc API/reference documentation.
- `/coverage/`: generated Vitest HTML coverage report.

TypeDoc generates technical reference documentation in `docs/`:

```bash
npm run docs
```

During CI, documentation is copied into:

```txt
out/docs/
```

Coverage is copied into:

```txt
out/coverage/
```

Both are deployed publicly with the GitHub Pages artifact.

`npm run expose:reports` also generates `out/coverage-badge.json` from the
Vitest line coverage total. Shields.io reads that endpoint, so the README does
not store a hardcoded coverage percentage.

## Architecture Notes

- Product data lives in `src/data/products.ts` to keep the static export deterministic.
- Cart state uses React Context plus `useReducer` for explicit and testable state transitions.
- Checkout is a browser-only Stripe-style mock to avoid server endpoints and secret handling.
- Public URLs use base-path-aware helpers so the app works under `/headless-commerce/`.
- Native buttons and links share action styles. Badge tones, information cards and Pages report URLs are reused across routes.
- Dark mode uses shared preference identifiers in the pre-hydration script and the client store.
- UI/state dependencies are intentionally minimal.

## Trade-Offs

- Static export prevents runtime personalization, live inventory, API routes, server redirects, and server-side image optimization.
- Client-side search and filtering are appropriate for a small local catalog.
- Checkout demonstrates frontend integration shape only.

## License

Released under the MIT License. See [LICENSE](LICENSE).

Copyright (c) 2026 Daniele Masone.

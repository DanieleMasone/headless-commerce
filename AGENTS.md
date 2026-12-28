# AGENTS.md

## Project Purpose

`headless-commerce` is an enterprise-grade frontend portfolio project for a static headless commerce experience. It demonstrates conversion-oriented ecommerce UX, accessible cart and checkout flows, local product data, test coverage, generated API documentation, and GitHub Pages deployment without a production Node.js server.

## Tech Stack

- Next.js App Router with static export
- React 19
- TypeScript strict mode
- Tailwind CSS 4
- Vitest and React Testing Library for unit and component tests
- Playwright for end-to-end tests
- ESLint and Prettier
- TypeDoc with TSDoc/JSDoc comments
- GitHub Actions and GitHub Pages

## Runtime and Package Manager

- Required Node.js version: `24.22.1` from `.node-version`, `.nvmrc`, and `package.json` engines.
- Package manager: npm.
- Install dependencies with `npm ci`.
- CI must use `npm ci`, not `npm install`, so `package.json` and `package-lock.json` must stay in sync.

## Development Commands

Use these npm and repository scripts:

- `npm run dev`: start the Next.js development server.
- `npm run build`: generate Next types, run the static Next.js build, normalize nested segment payload filenames, and refresh prepared Next type stubs.
- `npm run start`: serve the exported static site locally from `out/`.
- `npm run lint`: run ESLint with zero warnings allowed.
- `npm run format`: format the repository with Prettier.
- `npm run format:check`: verify Prettier formatting.
- `npm run typecheck`: run Next type generation and `tsc --noEmit`.
- `npm run test`: run Vitest once.
- `npm run test:watch`: run Vitest in watch mode.
- `npm run test:coverage`: run Vitest with coverage gates and HTML report generation.
- `npm run test:e2e`: run Playwright E2E tests against the generated `out/` static export. Run `npx playwright install chromium` once and `npm run build` first when using it outside `npm run ci`.
- `npm run docs`: clean and generate TypeDoc HTML documentation into `docs/`.
- `npm run docs:clean`: remove generated TypeDoc output.
- `npm run expose:reports`: copy generated docs and coverage into `out/docs/` and `out/coverage/`, then generate `out/coverage-badge.json` from Vitest line coverage.
- `npm run ci`: run format check, lint, typecheck, coverage tests, docs, build, report exposure, E2E tests, and static export assertions.
- `npm run deploy:check`: verify coverage, docs, static build, report exposure, and export integrity.
- `node scripts/verify-published-pages.mjs`: check the HTTP responses at `PAGES_URL` using the badge JSON from the same build in `EXPECTED_COVERAGE_BADGE`. The Pages workflow supplies both values after deployment.

## Static Export Constraints

- Keep `output: "export"` in `next.config.ts`.
- Keep `images: { unoptimized: true }` because GitHub Pages cannot run the Next.js image optimization server.
- Keep `trailingSlash: true`.
- Keep support for `NEXT_PUBLIC_BASE_PATH=/headless-commerce` through `basePath` and `assetPrefix`.
- `NEXT_PUBLIC_SITE_URL` supplies the public metadata origin (defaults to `https://danielemasone.github.io`); canonical and image paths must include `NEXT_PUBLIC_BASE_PATH` exactly once.
- Do not add API routes, Server Actions, SSR runtime requirements, middleware that requires a server, or production-only Node.js dependencies.
- Product data must remain local to the repository.
- Checkout must remain a browser-only Stripe mock with no real keys and no server call.
- Public report links must remain navigable on GitHub Pages:
  - `/coverage/`
  - `/docs/`
- Use the existing base path helper for public assets, report links, and other URLs that must work under `https://danielemasone.github.io/headless-commerce/`.
- Product images referenced by data must exist under `public/products/`.
- Product pages must not present another product's image as an alternate gallery view.
- `scripts/normalize-static-export.mjs` supplies flat segment payload filenames for Next.js Windows export issue #85374. Keep this build-only workaround until upstream exports match browser requests; do not hide missing assets with preview-server rewrites or successful 404 responses.
- Do not hardcode root-relative public URLs in a way that breaks project Pages deployment.

## Code Style

- Keep TypeScript strict and avoid `any`.
- Prefer explicit domain names over generic names.
- Keep components small, readable, and focused on one job.
- Prefer native React, Next.js, and TypeScript patterns already used in the repo.
- Avoid premature abstractions, unnecessary wrappers, and barrel files that do not reduce real complexity.
- Do not leave dead code, unused exports, unused CSS, stale tests, or unused public assets.
- Do not leave `console.log` or debugging code in application source or tests.
- Use comments sparingly. Add TSDoc/JSDoc only where it helps future maintainers understand public modules and domain contracts.

## UI/UX Rules

- Preserve a polished ecommerce experience on mobile, tablet, and desktop.
- Maintain at least AA-level contrast in light and dark themes.
- Use semantic HTML and clear heading hierarchy.
- Keep visible focus states obvious and consistent.
- Maintain keyboard navigation for header actions, filters, product links, cart drawer, and checkout.
- Cart drawer requirements:
  - native modal dialog with an inert background
  - `aria-modal`
  - focus management
  - Escape-to-close
  - overlay click close
  - logical tab order
  - live announcement for cart updates
- Theme switch requirements:
  - persist explicit user choice in `localStorage`
  - respect `prefers-color-scheme` when no explicit choice exists
  - avoid hydration mismatches
  - expose the theme switch as an action button with an accessible name that updates with the theme
  - label must describe the next action, not the current state. If the current theme is dark, the label is "Attiva tema chiaro"; if the current theme is light, the label is "Attiva tema scuro".
- Keep product cards, filters, checkout, report links, and footer usable at narrow widths without horizontal overflow.
- Keep mobile hit targets at least 44px where controls are interactive.

## Testing Rules

- Update tests whenever behavior changes.
- Prefer semantic tests that assert user-visible behavior over fragile implementation details.
- Maintain coverage gates:
  - statements >= 80
  - branches >= 75
  - functions >= 80
  - lines >= 80
- Unit and component tests should cover:
  - cart reducer behavior
  - cart persistence
  - price formatting
  - product search, filters, sorting, and data integrity
  - checkout mock behavior
  - base path routing helper
  - dark mode initial state and toggle label
  - cart drawer accessibility behavior
  - product and cart UI interactions
- Playwright tests should cover real user flows:
  - homepage visit
  - product filtering and search
  - product detail navigation
  - add to cart
  - cart drawer quantity updates
  - mock checkout
  - dark mode toggle
  - public docs and coverage links
- Keep the axe checks in the existing Playwright suite. Verify keyboard interaction, focus, reflow and announcements separately from axe.
- Do not lower coverage gates or remove meaningful tests to make CI pass.
- Validate changes to the hosted smoke test with a successful response, an invalid page or badge, an unexpected status for the missing route, and a request timeout.

## Documentation Rules

- Use the shared action styles for native buttons and CTA links, and the typed Badge tones for recurring color variants.
- Use TSDoc/JSDoc for meaningful public modules and domain APIs only.
- Keep documentation focused on real APIs such as product model, cart types, cart reducer, cart provider/hooks, checkout mock, price formatter, routing/basePath helper, and public component props where useful.
- Do not document trivial components just to inflate generated docs.
- TypeDoc must generate public HTML documentation into `docs/`.
- User-facing documentation must live in static app pages such as `/guide/` or `/engineering/`; generated TypeDoc output under `/docs/` must remain API/reference documentation.
- `coverage/` and `docs/` must be published on GitHub Pages, not only uploaded as CI artifacts.
- `npm run expose:reports` must ensure generated reports are included in `out/coverage/` and `out/docs/`.
- Repository badges must represent live project state. Do not hardcode coverage, version, build, or runtime values when a reliable dynamic source exists.
- The coverage badge endpoint must be generated from `coverage/coverage-summary.json` and included in the Pages artifact as `out/coverage-badge.json`.
- Keep the publish verification documented in the README and Engineering page when its public checks change.
- Do not manually edit generated `docs/`, `coverage/`, or `out/` content unless the task explicitly targets generated output.

## CI/CD Rules

- `npm run ci` must pass before considering code changes complete.
- For documentation-only changes, run at least `npm run format:check`; run broader checks when the change could affect build, tests, docs, or deployment.
- GitHub Actions must set up Node.js from `.node-version`.
- GitHub Pages deployment must upload `out/`.
- Coverage and docs must be copied into `out/` before the Pages artifact is uploaded.
- Do not change the Pages workflow without verifying the static export output and report paths.
- The deployment branch is the repository default branch, currently `master`; the workflow also watches `main` for portability.
- Build and publish verification use `contents: read` and check out without persisting credentials. Scope `pages: write` and `id-token: write` to the deploy job.
- Serialize default-branch push runs through publish verification and let the active run finish when a new push arrives.
- Run the public HTTP smoke test as a separate job after a successful Pages deployment. Pass the deployment URL and the coverage badge from the same build to the script.
- Keep CodeQL Advanced Setup independent of CI and Pages. Use the default queries for JavaScript and TypeScript and GitHub Actions in parallel on pushes and pull requests targeting `master` and on manual dispatch. Confirm that Default Setup is disabled before enabling the workflow. Review CodeQL findings in GitHub Code scanning and dependency advisories with `npm audit`.

## Dependency Policy

- Dependency and GitHub Actions upgrades are intentionally manual. Do not add Dependabot version or security update pull requests, Renovate, cron, scheduled workflows, or dependency update bots. Read-only dependency alerts are compatible with manual updates.
- Keep TypeScript on the supported 6.0.x line until TypeDoc and typescript-eslint declare compatibility with TypeScript 7.
- ESLint 10 is blocked by the stable React, import, and JSX accessibility plugins in `eslint-config-next`. Keep the last compatible 9.x release until their peer ranges support 10; do not force peers or disable rules to migrate.
- Review full `npm audit` results during manual maintenance, including tooling used in CI or on developer machines. Treat high or critical findings that apply to those paths or to the published app as blockers for the affected change. Review findings that require features outside the static deployment, document deliberate upstream holds, and investigate registry errors as failed audits.
- Review dependency lifecycle scripts with `npm install-scripts ls` before changing `allowScripts`. The registry tarball for `fsevents@2.3.3` includes the universal macOS binary, so the project denies its install script. Recheck the denial when upgrading the package. Keep `unrs-resolver` under review until its native binding can be verified without the fallback on a supported Windows installation.
- Intentional security hold for `GHSA-g3hv-75wg-m249` and `GHSA-c859-jr93-m5j4`. TypeDoc 0.28.20 requires minimatch `^10.2.5`, and both fixes are available together from 11.0.8. TypeDoc uses repository-controlled glob patterns to generate static reference pages. The TypeScript-ESTree tree resolves a patched 11.x copy through its own declared range. Recheck TypeDoc during manual maintenance and avoid forcing a cross-major override.
- Do not add dependencies without a clear technical reason.
- Prefer native React, Next.js, TypeScript, browser, and existing project utilities.
- Add a dependency only when it reduces real complexity, improves measurable quality, or provides a well-tested capability that would be risky to maintain locally.
- Explain every new dependency in the change summary and ensure `package-lock.json` is updated.
- Before adding UI, state, data, testing, accessibility, or build tooling packages, check whether the current stack already solves the problem cleanly.

## Technology Freshness Policy

- When a task concerns libraries, frameworks, GitHub Actions, Next.js, testing, accessibility tooling, package manager behavior, or Codex configuration, check current official documentation before proposing changes.
- Do not assume previous technical choices are still optimal.
- Evaluate upgrades and modern alternatives, but do not apply them automatically.
- Any upgrade must preserve GitHub Pages static export compatibility, strict TypeScript, coverage gates, public docs/coverage, and CI reliability.

## Cleanup Policy

- Remove unused files, components, utilities, assets, tests, generated references, and stale documentation when they are clearly obsolete.
- Do not keep broken public paths or unlinked reports.
- Do not keep placeholder product content, duplicated product slugs, missing product images, or product fields that are not rendered or tested.
- Keep generated directories out of manual edits:
  - `.next/`
  - `out/`
  - `coverage/`
  - `docs/`
  - `playwright-report/`
  - `test-results/`
  - `node_modules/`
- Preserve useful architecture that supports testability, accessibility, static export, or GitHub Pages deployment.

## Definition of Done

For code changes, the task is done only when:

- formatting passes with `npm run format:check`
- lint passes with `npm run lint`
- TypeScript passes with `npm run typecheck`
- unit and component coverage passes with `npm run test:coverage`
- E2E tests pass with `npm run test:e2e`
- TypeDoc generation passes with `npm run docs`
- static export build passes with `npm run build`
- public reports are exposed with `npm run expose:reports`
- static export output is asserted with `node scripts/assert-static-export.mjs`
- `npm run ci` passes when the change affects application code, tests, docs generation, build, or deployment
- homepage, `/guide/`, `/engineering/`, product detail, checkout, `/coverage/`, and `/docs/` links remain valid under `NEXT_PUBLIC_BASE_PATH=/headless-commerce`
- changes to the Pages workflow preserve a separate hosted verification result and report the first applicable hosted run once the changes are deployed
- no server runtime, API route, Server Action, or GitHub Pages regression has been introduced

# Expense Tracker – E2E Automation Suite

Playwright + BDD (Gherkin) end-to-end tests for the Expense Tracker app,
running on the `@playwright/test` runner via `playwright-bdd`.

## Stack

- **Automation tool**: [Playwright](https://playwright.dev)
- **BDD framework**: [`playwright-bdd`](https://vitalets.github.io/playwright-bdd/) — compiles `.feature` files into Playwright specs
- **Runner**: `@playwright/test` (built-in parallelism, tracing, HTML reporting)

## Directory layout

```
e2e/
  features/    Gherkin .feature files (one per app area)
  steps/       Given/When/Then step definitions
  support/
    fixtures.js       playwright-bdd createBdd() + custom fixtures (request, authedUser, authedPage, world)
    api-client.js     REST helpers that call the Express API directly for fast test-data setup
    test-data.js      unique user/email builders and payload factories
    pages/            Page Object classes, one per app page
  playwright.config.js
  .env.example
```

## Prerequisites

- Node.js 18+
- The app's own dependencies installed (`npm run install-all` from the repo root)

## Install

From the `e2e/` directory:

```
npm install
npm run install-browsers   # installs the Chromium browser used by the suite
```

Or from the repo root:

```
npm run test:e2e:install
```

## Running the tests

All commands below are run from `e2e/` (or via the root `npm run test:e2e`
equivalents noted below).

```
npm test              # headless run of the full suite
npm run test:headed   # headed run, visible browser
npm run test:ui       # Playwright UI mode (step through scenarios interactively)
npm run test:debug    # debug mode (Playwright Inspector)
npm run report        # open the last HTML report
```

From the repo root:

```
npm run test:e2e            # equivalent of `npm test` inside e2e/
npm run test:e2e:install    # install e2e/ deps + Chromium browser
```

The suite auto-generates Playwright specs from the `.feature` files on every
run (`bddgen`), so there's no separate compile step to remember.

## How the app under test is started

`playwright.config.js` defines two `webServer` entries — one for the Express
API (`npm run dev --prefix ../server`, port 5000) and one for the Vite client
(`npm run dev --prefix ../client`, port 5173). If those servers are already
running locally (e.g. via `npm run dev` from the repo root), Playwright
reuses them (`reuseExistingServer: true`) instead of starting duplicates.

## Environment variables

See `.env.example`. Copy it to `.env` to override defaults:

- `BASE_URL` — client URL the browser navigates to (default `http://localhost:5173`)
- `API_URL` — API base URL used by `support/api-client.js` for direct REST calls (default `http://localhost:5000`)

## Test data & auth strategy

Every scenario creates its own unique user (via direct API registration) so
scenarios can run in parallel without colliding. Most features authenticate
by seeding a JWT into `localStorage` before navigating (fast, skips the UI
login form); `auth.feature` is the exception — it exercises real
registration/login/logout through the UI, since that's the behavior under
test.

## Coverage

Feature files under `features/` cover: authentication, navigation, dashboard,
expenses, categories, budgets, income, reports, and settings — roughly 55-60
scenarios in total, built from reading the app's routes, pages, and API
routes directly.

## Notes on selectors

The app has no `data-testid` hooks, so Page Objects rely on
`getByRole`/`getByLabel`/`getByPlaceholder`/`getByText` and a few Tailwind
class selectors, scoped under the modal overlay (`.fixed.inset-0`) where
needed to avoid collisions with identically-labelled filter-bar fields.

## Artifacts

`playwright-report/`, `test-results/`, `.features-gen/`, `allure-results/`,
and `allure-report/` are generated on each run and are git-ignored (see
`.gitignore`).

## Allure report

The suite also emits raw Allure results via the `allure-playwright` reporter
into `allure-results/`. To turn those into a viewable HTML report:

```
npm run report:allure   # requires a JVM on PATH — needs Java 8+ installed
npx allure open allure-report   # or just open allure-report/index.html
```

## CI/CD (self-hosted runner)

`.github/workflows/e2e-ci.yml` runs the whole pipeline on a **self-hosted**
GitHub Actions runner — i.e. it builds, deploys, and tests the app on
whatever machine you register as the runner, rather than a GitHub-hosted
cloud VM.

**One-time setup:**
1. In the repo on GitHub: **Settings → Actions → Runners → New self-hosted
   runner**, and follow the OS-specific `config`/`run` commands GitHub gives
   you to register your machine as a runner for this repo.
2. Make sure Git Bash, Node.js 22+, and a JVM (Java 8+, for the Allure CLI)
   are available on that machine — the workflow installs Node and Java via
   `actions/setup-node`/`actions/setup-java` on each run, but the runner
   itself still needs Git Bash for the `shell: bash` steps.
3. (Optional) Add a repo secret named `JWT_SECRET`. If omitted, the workflow
   generates a random one for each run — fine for e2e testing, since every
   test creates its own throwaway user.

**What the pipeline does, in order:** checkout → install deps → build the
client → *deploy to the local environment* (writes `server/.env`, starts the
API and a production client preview server in the background on the runner,
health-checks both) → install Playwright browsers → run the e2e suite against
that local deployment → generate the Allure report → upload the Allure
report, raw Allure results, and the Playwright HTML report as workflow
artifacts → stop the background server/client processes.

**Triggers:** push to `main`/`automation-script`, pull requests into `main`,
or manually via **Actions → E2E CI/CD (self-hosted local deploy) → Run
workflow**.

After a run finishes, download the `allure-report` artifact from the
workflow run's summary page and open `index.html` locally to view it.

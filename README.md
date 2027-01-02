# Playwright TypeScript Cucumber Framework

For a complete per-file responsibility map, see [Framework file documentation](./docs/framework-file-documentation.md).

An end-to-end automation framework using Playwright, TypeScript, and Cucumber. It covers the 26 published AutomationExercise test cases, JSONPlaceholder user API examples, and browser iframe/window, form, and file-handling examples on external demo sites.

## What is implemented

| Area | Current examples |
| --- | --- |
| AutomationExercise accounts | Register accounts, log in/out, reject invalid and duplicate credentials, and delete accounts |
| AutomationExercise contact and home | Submit the Contact Us form with an attachment, open the published test-case page, subscribe, and verify scroll behavior |
| AutomationExercise products and cart | Browse/search products, filter categories/brands, submit a review, manage cart quantities/items, subscribe, and add recommendations |
| AutomationExercise checkout | Verify cart totals and guest checkout requirements; register or log in, review addresses, pay, confirm orders, and download invoices |
| API | Read a JSONPlaceholder user and submit a user-creation request |
| Browser capabilities | Edit a single iframe, inspect nested frames, and switch between a parent tab and popup |
| Practice forms | Complete valid form controls, validate required fields and date ranges, and verify input limits |
| File handling | Upload a single or multiple in-memory files and generate text/PDF downloads |

The authentication and checkout examples use AutomationExercise. The API example uses JSONPlaceholder. The practice-form and file-handling examples use `testautomationpractice.blogspot.com`. The iframe/window examples use `the-internet.herokuapp.com`. These are public demo services; a run needs network access and their availability is outside this repository's control. The `@visual` tag is not used by the framework: screenshot comparison is disabled until a page owner approves and maintains named baseline images.

## Architecture and conventions

The repository separates executable acceptance assets from unit coverage:

```text
tests/
  acceptance/
    features/       # Gherkin specifications, grouped by capability
    steps/          # Cucumber glue, grouped to match feature domains
  unit/             # Fast isolated framework tests
src/
  api/              # API client, services, models, and manager
  assertions/       # Shared UI and API assertions
  base/             # Reusable browser interaction foundation
  pageObjectFactory/# Scenario page-object manager
  pages/            # UI page objects
  support/          # Configuration, world, hooks, and lifecycle utilities
  testData/         # Typed JSON-backed form and file fixtures
scripts/            # Report and maintenance commands
env/                # Environment-specific settings
reports/            # Generated reports and run artifacts
```

Keep feature files and their step definitions aligned by capability. Keep reusable mechanics in `src/`; keep test-specific behavior and specs under `tests/`.

### Gherkin and step definitions

- Feature specifications live under `tests/acceptance/features/`; their step implementations are grouped by area under `tests/acceptance/steps/`.
- Scenarios use behavior-focused Given/When/Then steps. Registration uses a Scenario Outline; checkout uses data tables for products, payment details, and expected cart items.
- Current tags include `@tc01` through `@tc26` for published AutomationExercise case traceability, plus `@api`, `@api-only`, `@auth`, `@checkout`, `@download`, `@e2e`, `@file-handling`, `@forms`, `@iframe`, `@negative`, `@positive`, `@practice`, `@regression`, `@smoke`, `@ui`, `@upload`, and `@windows`. Use `@api` for API scenarios, including hybrid UI/API scenarios; add `@api-only` when the scenario does not need a browser.
- Retries are limited to scenarios explicitly tagged `@flaky`; non-flaky scenarios are never retried. Failed attempts scheduled for retry are recorded in a run-specific `reports/cucumber-retries-<run-id>.jsonl` file. CI reports the retry rate and fails the run if any scenario needed a retry, so a retry-pass is not treated as clean.

### Scenario state and lifecycle

- `CustomWorld` holds scenario-scoped browser, context, page, page manager, API context, API manager, and last API response references.
- Cucumber hooks launch a browser lazily once per worker when the first browser-backed scenario runs. Scenarios tagged `@api` get a fresh API request context and browser context/page, supporting hybrid UI/API tests. Scenarios tagged `@api-only` get an API context but no browser; scenarios without either API tag do not create an API context.
- When enabled, each UI context starts Playwright tracing. On failure, hooks capture a screenshot, save a trace when tracing is enabled, retain and attach the video when recording is enabled, and attach the last API response body when available. Artifact names include feature, scenario, and attempt identities to avoid collisions. Artifact errors are reported after scenario resources have been closed.
- Cucumber's step/hook budget comes from `TIMEOUT` (60,000 ms fallback). UI actions, navigation, and assertions share `UI_TIMEOUT` (15,000 ms fallback), which must be lower than `TIMEOUT`; per-call overrides are available and should remain within the step budget. API requests use `API_TIMEOUT` (15,000 ms fallback).

### UI page layer

- `BasePage` implements the shared `IActions` contract and centralizes navigation, common locator actions, state assertions, scrolling, page waits, dialog handling, frame resolution, and window/tab operations. Actions can target a page or a single/nested frame; Playwright-specific locator and frame support remains in `BasePage`.
- Concrete page objects keep page-specific selectors and workflows. `PageManager` creates those objects lazily and shares a mutable `PageHolder`; updating the holder when switching tabs makes existing page objects use the active tab.
- `UiAssertions` wraps Playwright assertions for elements and pages. Prefer these helpers or Playwright's built-in locator assertions over fixed sleeps.

### API layer

- A Playwright `APIRequestContext` is created for each `@api` or `@api-only` scenario and configured with `API_BASE_URL`.
- `BaseApiClient` provides GET, POST, PUT, PATCH, and DELETE requests, per-request timeout overrides, request timing/status logs, and shared status/JSON helpers.
- `UserService` currently exposes `GET /users/:id`, `POST /users`, and `DELETE /users/:id`. The feature examples exercise GET and POST only.
- `ApiAssertions` provides status, success, header, JSON-property, and array-size assertions. Request and response types are in `src/api/models/user.model.ts`.

## Configuration

`ENV` is selected once in the runner's process environment, not in an env file. Supported values are `dev`, `qa`, `staging`, `prod`, and `local`; it defaults to `qa`. The runner selects `env/.env.<ENV>`. The optional shared `env/.env` file is loaded first, then the selected environment file; process values override both. Code defaults are used for settings not supplied by either source.

The currently checked-in `env/.env.*` files are tracked by Git. The `.gitignore` pattern does not untrack files that are already tracked. Keep credentials and other secrets out of them; use CI secrets or process environment variables for sensitive values.

| Setting | Meaning | Code fallback / validation |
| --- | --- | --- |
| `ENV` | Selects the environment file; read from the process only | `qa`; one of `dev`, `qa`, `staging`, `prod`, `local` |
| `BASE_URL` | Legacy UI base URL; current page objects do not use it | `https://www.saucedemo.com` |
| `SIGNUP_BASE_URL` | AutomationExercise base URL used by account, product, contact, cart, and home page objects | `https://automationexercise.com` |
| `AUTOMATION_PRACTICE_URL` | Practice forms and file-handling site base URL | `https://testautomationpractice.blogspot.com/` |
| `API_BASE_URL` | API request base URL | `https://jsonplaceholder.typicode.com` |
| `API_TIMEOUT` | API request timeout in milliseconds | `15000`; positive integer |
| `BROWSER` | Browser engine | `chromium`; one of `chromium`, `firefox`, `webkit` |
| `HEADLESS` | Headless browser mode | `true`; must be `true` or `false` |
| `RECORD_VIDEO` | Record scenario videos for failure retention | `false`; must be `true` or `false` |
| `ENABLE_TRACING` | Capture Playwright traces for failed scenarios | `false`; must be `true` or `false` |
| `DEVICE` | Playwright device profile | Unset; scripts provide `iPhone 15 Pro` or `Pixel 7` for mobile runs |
| `PARALLEL` | Cucumber worker count | `4`; integer of at least 1 |
| `RETRY` | Maximum Cucumber retries | `2`; integer of at least 0 |
| `UI_TIMEOUT` | Default timeout for UI actions, navigation, and assertions in milliseconds | `15000`; positive integer less than `TIMEOUT` |
| `TIMEOUT` | Maximum duration for a Cucumber step or hook in milliseconds | `60000`; positive integer greater than `UI_TIMEOUT` |
| `SLOW_MO` | Browser action delay in milliseconds | `0`; non-negative number |

Invalid environment/browser names, boolean values, and numeric values fail during configuration loading. CI (`CI=true`) also requires the selected `env/.env.<ENV>` file to exist and rejects an unrecognized `DEVICE` profile. Device profiles are validated when browser context options are created in all environments; an invalid profile never silently falls back to desktop. Video recording and tracing default to disabled for faster local runs; set `RECORD_VIDEO=true` and/or `ENABLE_TRACING=true` to enable them. CI explicitly enables both to retain failure artifacts.

`cucumber.mjs` imports `config.ts` for the default worker and retry counts, while retaining Cucumber-specific imports, formatters, and retry filter. The `single` Cucumber profile is a debug-only override (one worker, zero retries, summary output) used by the VS Code launch configurations.

## Getting started

Requirements: Node.js 24 (the version used in CI) and npm.

```sh
npm ci
npx playwright install
npm test
```

`npx playwright install` installs the supported browser engines. On Linux CI, the workflow uses `npx playwright install --with-deps`.

Run the TypeScript check separately with:

```sh
npm exec -- tsc --noEmit
```

## Common commands

| Command | Purpose |
| --- | --- |
| `npm test` | Run the default Cucumber suite; its `pretest` hook first removes screenshots, videos, and traces |
| `npm run lint` | Run Biome lint checks across source, tests, and scripts |
| `npm run format:check` | Verify code and project configuration formatting |
| `npm run format` | Apply the configured formatter to code and project configuration |
| `npm exec -- tsc --noEmit` | Type-check the project without emitting build output |
| `npm run test:unit` | Run focused unit tests, including configuration validation and teardown behavior |
| `npm run report:retries` | Report the retry rate for the `CUCUMBER_RUN_ID` run; exits unsuccessfully if any retry occurred |
| `npm run verify:cucumber-report` | Verify the Cucumber JSON report contains scenarios and no failed, skipped, or incomplete hook/step results |
| `npm run test:chrome:parallel` | Run Chromium scenarios using the configured worker/retry settings |
| `npm run test:firefox:parallel` | Run Firefox scenarios using the configured worker/retry settings |
| `npm run test:webkit:parallel` | Run WebKit scenarios using the configured worker/retry settings |
| `npm run test:mobile:ios:parallel` | Run WebKit using the `iPhone 15 Pro` profile |
| `npm run test:mobile:android:parallel` | Run Chromium using the `Pixel 7` profile |
| `npm run test:chrome:headed` | Run the full suite in headed Chromium |
| `npm run test:firefox:headed` | Run the full suite in headed Firefox |
| `npm run test:webkit:headed` | Run the full suite in headed WebKit |
| `npm run test:chrome:smoke` | Run scenarios tagged `@smoke` in Chromium |
| `npm run test:chrome:negative` | Run scenarios tagged `@negative` in Chromium |
| `npm run test:chrome:checkout` | Run scenarios tagged `@checkout` in Chromium |
| `npm run test:chrome:checkout:headed` | Run checkout scenarios in headed Chromium |
| `npm run test:dev` | Run using the `dev` environment |
| `npm run test:qa` | Run using the `qa` environment |
| `npm run test:staging` | Run using the `staging` environment |
| `npm run test:local` | Run using the `local` environment |
| `npm run test:uifeature` | Run `tests/acceptance/features/ui/iframe_demo.feature` only |
| `npm run test:apifeature` | Run `tests/acceptance/features/api/user_api.feature` only |
| `npm run report` | Generate `reports/html-report/index.html` from the latest Cucumber JSON report |
| `npm run report:allure` | Generate the Allure report at `reports/allure-report/index.html` from the latest run |
| `npm run report:allure:open` | Open the generated Allure report in a browser |
| `npm run test:report` | Run configured Chromium tests, then generate the expanded report if tests pass |
| `npm run test-trace` | Open the named checkout trace at `reports/traces/Complete_end_to_end_checkout_with_multiple_items.zip` |
| `npm run clean` | Delete screenshot, video, trace, and Allure result/report directories |

Other browser, environment, and tag combinations can be selected with process environment variables or Cucumber CLI options. All Cucumber runner scripts automatically clean screenshots, videos, traces, and Allure outputs before execution. The unit-test script does not clean those artifacts.

## Reports and CI

Cucumber writes:

- `reports/cucumber-report.html` — Cucumber HTML output
- `reports/cucumber-report.json` — JSON input for the expanded report
- `reports/screenshots/` — failure screenshots
- `reports/traces/` — failure traces when `ENABLE_TRACING=true`; saved traces are attached to the Cucumber scenario report as ZIP artifacts
- `reports/videos/` — failed-scenario videos when `RECORD_VIDEO=true`
- `reports/html-report/index.html` — expanded report generated by `npm run report`
- `reports/allure-results/` — raw Allure results generated by every Cucumber run
- `reports/allure-report/index.html` — interactive Allure report generated by `npm run report:allure`

The GitHub Actions workflow in `.github/workflows/e2e-pipeline.yml` runs static checks and unit tests on pushes and pull requests targeting `main` or `master`, then runs the `@smoke` scenarios in Chromium. Pull-request runs are cancelled when a newer commit is pushed to the same PR. The full suite runs across Chromium, Firefox, and WebKit on the weekly schedule (Mondays at 04:00 UTC) or when manually dispatched with the `cross-browser` suite; manual runs can select `dev`, `qa`, or `staging`. Full runs enable video and tracing, while the PR smoke run keeps them disabled. E2E reports are generated and uploaded even after test failure, and the original test result is enforced after reporting. Workflow permissions are read-only, and GitHub Actions are pinned to commit SHAs. Reports are uploaded separately as `full-execution-report-<browser>` artifacts and retained for 14 days.

## Repository file map

### Project and tooling files

| File | Purpose |
| --- | --- |
| `README.md` | Framework overview, configuration, commands, and file map |
| `package.json` | Dependencies and npm commands |
| `package-lock.json` | Locked dependency tree used by `npm ci` |
| `biome.json` | Biome lint and formatting rules |
| `cucumber.mjs` | Cucumber profiles, step/support imports, formatters, and retry filter |
| `scripts/report-retries.ts` | Reports retry counts/rate and fails when scenarios required retries |
| `tsconfig.json` | Strict TypeScript compiler settings and included source paths |
| `.gitignore` | Ignores dependencies, build output, reports, and matching env paths |
| `generate-report.cjs` | Builds the expanded Cucumber HTML report |
| `.github/workflows/e2e-pipeline.yml` | GitHub Actions test, report, and artifact workflow |
| `.vscode/launch.json` | Debug current feature or current scenario line using the `single` profile |
| `.vscode/settings.json` | Cucumber extension feature/glue patterns and editor parameter types |
| `LICENSE` | Apache License 2.0 text; package metadata declares `Apache-2.0` |
| `docs/FrameworkDetails.html` | Interactive architecture, configuration, commands, coverage, and maintenance handbook |
| `docs/framework-file-documentation.md` | Per-file implementation responsibility map |

### Environment files

| File | Purpose |
| --- | --- |
| `env/.env.dev` | Development settings |
| `env/.env.qa` | QA settings |
| `env/.env.staging` | Staging settings |
| `env/.env.prod` | Production settings |
| `env/.env.local` | Local settings |

These files contain application settings only; do not put the `ENV` selector in them. The optional shared `env/.env` file is not currently tracked.

### Feature specifications

| File | Coverage | Step definitions |
| --- | --- | --- |
| `tests/acceptance/features/ui/login.feature` | Login success, negative credential cases, and form visibility | `tests/acceptance/steps/ui/login.steps.ts` |
| `tests/acceptance/features/ui/user_sign_up.feature` | Successful account registration with personal, account, and address details | `tests/acceptance/steps/ui/user_sign_up.step.ts` |
| `tests/acceptance/features/ui/checkout.feature` | Guest/registered checkout, payment, order confirmation, and invoice download | `tests/acceptance/steps/ui/checkout.steps.ts` |
| `tests/acceptance/features/ui/contact_and_test_cases.feature` | Contact form and published test-cases page | `tests/acceptance/steps/ui/contact_and_test_cases.steps.ts` |
| `tests/acceptance/features/ui/products.feature` | Product details, search, categories, brands, and reviews | `tests/acceptance/steps/ui/products.steps.ts` |
| `tests/acceptance/features/ui/shopping_cart.feature` | Cart contents, quantity, removal, persistence, subscriptions, and recommendations | `tests/acceptance/steps/ui/shopping_cart.steps.ts` |
| `tests/acceptance/features/ui/home_page.feature` | Home subscription and scroll behavior | `tests/acceptance/steps/ui/home_page.steps.ts` |
| `tests/acceptance/features/api/user_api.feature` | User lookup and user creation | `tests/acceptance/steps/api/user_api.steps.ts` |
| `tests/acceptance/features/ui/iframe_demo.feature` | Single and nested iframe behavior | `tests/acceptance/steps/ui/iframe_demo.steps.ts` |
| `tests/acceptance/features/ui/windows_demo.feature` | Parent and popup tab handling | `tests/acceptance/steps/ui/windows_demo.steps.ts` |
| `tests/acceptance/features/ui/practice_forms.feature` | Valid/negative practice forms, date ranges, and input limits | `tests/acceptance/steps/ui/practice_forms.steps.ts` |
| `tests/acceptance/features/ui/file_handling.feature` | Single/multiple uploads and text/PDF downloads | `tests/acceptance/steps/ui/file_handling.steps.ts` |

### TypeScript implementation

| File | Responsibility |
| --- | --- |
| `src/support/config.ts` | Environment selection, env-file precedence, validation, and typed runtime settings |
| `src/support/browser-factory.ts` | Browser launch, device context options, viewport, and video recording |
| `src/support/custom-world.ts` | Cucumber World state for UI and API scenarios |
| `src/support/hooks.ts` | Browser/API setup and teardown, tracing, failure artifacts, and Cucumber timeout |
| `src/support/artifact-naming.ts` | Creates feature-, scenario-, and attempt-specific artifact names |
| `src/support/retry-metrics.ts` | Records retry-triggering failures and calculates retry rate |
| `src/support/navigation-retry.ts` | Retries recognized transient network navigation failures once |
| `src/support/scenario-artifacts.ts` | Captures screenshots/traces/API response text and manages recorded videos |
| `src/support/scenario-resources.ts` | Resolves API and browser requirements from scenario tags |
| `src/support/teardown-actions.ts` | Runs teardown operations independently and collects failures |
| `src/support/page-holder.ts` | Mutable active-page reference shared by page objects |
| `src/support/cucumber-report-verifier.ts` | Validates Cucumber JSON before CI accepts a run |
| `src/testData/test-data-fixtures.ts` | Combines typed JSON fixtures for practice forms and file handling |
| `src/testData/practiceForms.testdata.json` | Practice-form input values, date values, and validation expectations |
| `src/testData/fileHandling.testdata.json` | In-memory upload payloads and generated download expectations |
| `src/base/BasePage.ts` | Shared Playwright navigation, frame/window, action, wait, and assertion operations |
| `src/base/IActions.ts` | Shared driver-neutral UI action contract implemented by `BasePage` |
| `src/pageObjectFactory/PageManager.ts` | Lazy access to the page objects |
| `src/pages/AuthPage.ts` | AutomationExercise login, logout, and account actions |
| `src/pages/SignUpPage.ts` | AutomationExercise registration form and account creation |
| `src/pages/HomePage.ts` | AutomationExercise home, test cases, recommendations, subscription, and scroll actions |
| `src/pages/ContactUsPage.ts` | Contact form interaction, attachment upload, confirmation, and return navigation |
| `src/pages/ProductsPage.ts` | Browse products, add products to cart, and open the cart |
| `src/pages/CartPage.ts` | Cart line-item assertions and guest checkout prompt |
| `src/pages/CheckoutPage.ts` | Address review, payment, and order confirmation |
| `src/pages/IframeSandboxPage.ts` | Single/nested iframe demo interactions |
| `src/pages/WindowsDemoPage.ts` | Popup window demo interactions |
| `src/pages/PracticeFormsPage.ts` | Form controls, date ranges, required-field checks, and length limits |
| `src/pages/FileHandlingPage.ts` | Single/multiple in-memory uploads and text/PDF downloads |
| `src/assertions/UiAssertions.ts` | Shared locator and page-level Playwright assertions |
| `src/assertions/ApiAssertions.ts` | Shared HTTP status, header, JSON property, and array assertions |
| `src/api/ApiManager.ts` | Lazy API service access |
| `src/api/core/BaseApiClient.ts` | Shared API request methods, timeout handling, logging, and helpers |
| `src/api/models/user.model.ts` | User request and response TypeScript interfaces |
| `src/api/services/UserService.ts` | User API endpoints |
| `tests/acceptance/steps/ui/login.steps.ts` | Login Gherkin step bindings |
| `tests/acceptance/steps/ui/user_sign_up.step.ts` | Registration Gherkin step bindings |
| `tests/acceptance/steps/ui/home_page.steps.ts` | Home-page subscription and scroll step bindings |
| `tests/acceptance/steps/ui/contact_and_test_cases.steps.ts` | Contact form and test-cases page step bindings |
| `tests/acceptance/steps/ui/products.steps.ts` | Product discovery, category, brand, and review step bindings |
| `tests/acceptance/steps/ui/shopping_cart.steps.ts` | Cart-specific step bindings |
| `tests/acceptance/steps/ui/checkout.steps.ts` | Checkout Gherkin step bindings |
| `tests/acceptance/steps/api/user_api.steps.ts` | API Gherkin step bindings |
| `tests/acceptance/steps/ui/iframe_demo.steps.ts` | Iframe Gherkin step bindings |
| `tests/acceptance/steps/ui/windows_demo.steps.ts` | Window/tab Gherkin step bindings |
| `tests/acceptance/steps/ui/practice_forms.steps.ts` | Practice-form Gherkin step bindings |
| `tests/acceptance/steps/ui/file_handling.steps.ts` | Upload/download Gherkin step bindings |

### Unit tests

| File | Purpose |
| --- | --- |
| `tests/unit/browser-factory.test.ts` | Verifies the launch options passed to Chromium, Firefox, and WebKit, plus the video-recording setting |
| `tests/unit/scenario-resources.test.ts` | Verifies UI, hybrid API/UI, and API-only resource selection |
| `tests/unit/artifact-naming.test.ts` | Verifies artifact names distinguish features and scenario attempts |
| `tests/unit/scenario-artifacts.test.ts` | Verifies screenshot, trace, response, and passing/failing video behavior |
| `tests/unit/retry-metrics.test.ts` | Verifies retry-rate and retry-attempt calculations |
| `tests/unit/config-validation.test.ts` | Verifies invalid browser, boolean, and timeout settings fail at load time |
| `tests/unit/teardown-actions.test.ts` | Verifies teardown continues closing resources after an artifact failure |
| `tests/unit/cucumber-report-verifier.test.ts` | Verifies Cucumber JSON reports reject failed, skipped, or incomplete scenarios |
| `tests/unit/user-api-contract.test.ts` | Verifies user request and response payloads against Zod contracts |

`reports/` is generated at runtime and ignored by Git. `node_modules/` is installed from the package manifests and is not part of the framework source. Run `npm run lint`, `npm run format:check`, and `npm run test:unit` before submitting changes.

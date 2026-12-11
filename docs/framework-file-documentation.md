# Framework file documentation

This guide explains the responsibility of every maintained source, feature, test, script, configuration, and workflow file in the repository. It complements the runnable overview in [README.md](../README.md).

## Runtime flow

1. `cucumber.mjs` loads the Cucumber profiles and imports all step and support TypeScript files.
2. `src/support/hooks.ts` creates API/browser resources for the active scenario.
3. Cucumber executes behavior from `tests/acceptance/features/**/*.feature` through `tests/acceptance/steps/**/*.ts`.
4. Step definitions use `src/pageObjectFactory/PageManager.ts` and `src/api/ApiManager.ts` to reach page objects or API services.
5. Page objects reuse `src/base/BasePage.ts`; API services reuse `src/api/core/BaseApiClient.ts`.
6. Hooks collect screenshots, traces, videos, API response data, retry metrics, and close scenario resources.

## Project and tooling files

| File | Purpose |
| --- | --- |
| `package.json` | Declares dependencies and all test, lint, format, report, browser, environment, mobile, and cleanup commands. |
| `package-lock.json` | Locks dependency versions for reproducible `npm ci` installs. |
| `tsconfig.json` | Enables strict ES2022 TypeScript compilation and includes source, feature, test, and script roots. |
| `cucumber.mjs` | Defines Cucumber default and single profiles, worker/retry settings, imports, formatters, and retry filtering. |
| `biome.json` | Configures repository linting and formatting behavior. |
| `generate-report.cjs` | Loads the HTML reporter and converts Cucumber JSON output into `reports/html-report/`. |
| `.gitignore` | Excludes dependencies, generated reports, browser artifacts, build output, and local environment settings. |
| `.github/workflows/e2e-pipeline.yml` | Runs static/unit checks and smoke tests for pull requests, plus scheduled or manual cross-browser suites. |
| `.vscode/launch.json` | Provides VS Code launch entries for debugging a feature or scenario with the single Cucumber profile. |
| `.vscode/settings.json` | Configures Cucumber VS Code discovery, glue paths, and parameter types. |
| `LICENSE` | Contains the Apache License 2.0 text for the project. |

## Environment and configuration

| File | Purpose |
| --- | --- |
| `env/.env.dev` | Development environment URL and runtime settings. |
| `env/.env.qa` | QA environment URL and runtime settings. |
| `env/.env.staging` | Staging environment URL and runtime settings. |
| `env/.env.prod` | Production environment URL and runtime settings. |
| `env/.env.local` | Local environment URL and runtime settings. |
| `src/support/config.ts` | Selects `ENV`, loads shared/target environment files, validates values, and exports the typed `config` object. |

Environment values are resolved with target environment-file values overriding the optional shared file, while process environment values override files. `ENV` itself is intentionally selected only from the process environment.

## Gherkin feature specifications

| File | Purpose |
| --- | --- |
| `tests/acceptance/features/login.feature` | Defines login success, invalid credentials, missing credentials, locked accounts, and login form visibility behavior. |
| `tests/acceptance/features/checkout.feature` | Defines the SauceDemo multi-item cart, shipping, order summary, purchase, and confirmation flow. |
| `tests/acceptance/features/api/user_api.feature` | Defines JSONPlaceholder user retrieval and user creation behavior. |
| `tests/acceptance/features/iframe_demo.feature` | Defines single-iframe editing and nested-frame text verification behavior. |
| `tests/acceptance/features/windows_demo.feature` | Defines opening a popup tab, switching to it, and returning to the parent tab. |

## Step definitions

| File | Purpose |
| --- | --- |
| `tests/acceptance/steps/login.steps.ts` | Maps login Gherkin phrases to navigation, credential entry, and UI assertions. |
| `tests/acceptance/steps/checkout.steps.ts` | Maps checkout phrases to page-object actions and order verification. |
| `tests/acceptance/steps/api/user_api.steps.ts` | Maps API Gherkin phrases to user-service calls and API contract/status assertions. |
| `tests/acceptance/steps/iframe_demo.steps.ts` | Maps iframe phrases to frame navigation, text entry, and nested-frame verification. |
| `tests/acceptance/steps/windows_demo.steps.ts` | Maps tab/window phrases to popup opening, switching, closing, and parent-window verification. |

Step definitions should remain thin: translate Gherkin inputs and delegate behavior to page objects or API services.

## UI base and page-object layer

| File | Purpose |
| --- | --- |
| `src/base/BasePage.ts` | Provides shared navigation, page/window switching, frame resolution, locator actions, waits, and assertion helpers. |
| `src/pageObjectFactory/PageManager.ts` | Lazily creates page objects and shares one mutable active-page holder across them. |
| `src/support/page-holder.ts` | Defines the mutable `{ current: Page }` reference used by page objects after tab/window changes. |
| `src/pages/LoginPage.ts` | Encapsulates SauceDemo login selectors and login/dashboard/error visibility workflows. |
| `src/pages/InventoryPage.ts` | Encapsulates inventory product selection, cart navigation, and checkout entry. |
| `src/pages/CheckoutPage.ts` | Encapsulates shipping entry, order summary validation, purchase submission, and confirmation checks. |
| `src/pages/IframeSandboxPage.ts` | Encapsulates navigation and interactions for single and nested demo frames. |
| `src/pages/WindowsDemoPage.ts` | Encapsulates opening and verifying popup-tab behavior. |
| `src/assertions/UiAssertions.ts` | Wraps Playwright locator and page assertions with framework timeouts and clear interfaces. |

## API layer

| File | Purpose |
| --- | --- |
| `src/api/ApiManager.ts` | Lazily creates and exposes API service objects for a scenario request context. |
| `src/api/core/BaseApiClient.ts` | Implements shared GET/POST/PUT/PATCH/DELETE requests, timeouts, timing logs, status checks, and JSON parsing. |
| `src/api/models/user.model.ts` | Defines Zod request/response contracts and inferred TypeScript types for user API payloads. |
| `src/api/services/UserService.ts` | Maps user API operations to concrete endpoints for get, create, and delete operations. |
| `src/assertions/ApiAssertions.ts` | Provides status, success, header, JSON-property, array-length, and Zod contract assertions. |

## Cucumber and scenario support

| File | Purpose |
| --- | --- |
| `src/support/custom-world.ts` | Defines scenario-scoped browser, context, page, page-manager, API context, API manager, and last-response state. |
| `src/support/hooks.ts` | Creates resources before scenarios, sets tracing and timeouts, and cleans up/attaches failure artifacts afterward. |
| `src/support/browser-factory.ts` | Launches Chromium, Firefox, or WebKit and creates desktop, device, tracing, and video context options. |
| `src/support/scenario-resources.ts` | Uses scenario tags to decide whether a scenario needs browser and/or API resources. |
| `src/support/artifact-naming.ts` | Builds collision-resistant screenshot, trace, and video names from feature/scenario/attempt identities. |
| `src/support/retry-metrics.ts` | Writes run-specific retry JSONL records and calculates retry counts and retry rates. |
| `src/support/teardown-actions.ts` | Runs cleanup operations independently and collects failures instead of stopping after the first teardown error. |
| `src/support/cucumber-report-verifier.ts` | Validates Cucumber JSON for scenario count and failed, skipped, undefined, pending, ambiguous, or hook results. |

## Scripts

| File | Purpose |
| --- | --- |
| `scripts/report-retries.ts` | Reads run retry metrics and Cucumber JSON, prints retry statistics, and fails the run if a retry occurred. |
| `scripts/verify-cucumber-report.ts` | Loads Cucumber JSON and fails for unsuccessful scenarios or an insufficient scenario count. |

## Unit tests

| File | Purpose |
| --- | --- |
| `tests/unit/browser-factory.test.ts` | Tests browser launch settings, Chromium launch arguments, video configuration, and invalid device handling. |
| `tests/unit/scenario-resources.test.ts` | Tests UI-only, hybrid UI/API, and API-only resource selection. |
| `tests/unit/artifact-naming.test.ts` | Tests feature isolation and separate attempt names for generated artifacts. |
| `tests/unit/retry-metrics.test.ts` | Tests retry-record paths, retry counts, scenario counts, and retry-rate calculation. |
| `tests/unit/config-validation.test.ts` | Tests invalid browser, boolean, timeout, device, and environment configuration failures. |
| `tests/unit/teardown-actions.test.ts` | Tests that independent teardown actions continue after failures and return aggregated errors. |
| `tests/unit/cucumber-report-verifier.test.ts` | Tests report rejection for skipped/failed hooks and insufficient scenario counts. |
| `tests/unit/user-api-contract.test.ts` | Tests Zod request and response contracts for valid and invalid user payloads. |

## Runtime-generated directories

| Path | Purpose |
| --- | --- |
| `reports/cucumber-report.html` | Cucumber's built-in HTML report. |
| `reports/cucumber-report.json` | Cucumber machine-readable report consumed by report generation and verification. |
| `reports/cucumber-retries-<run-id>.jsonl` | Run-specific retry attempt records. |
| `reports/screenshots/` | Failure screenshots with collision-resistant names. |
| `reports/traces/` | Saved Playwright trace ZIP files for failed scenarios. |
| `reports/videos/` | Retained failure videos; passing-run videos are removed. |
| `reports/html-report/` | Expanded HTML report generated from Cucumber JSON. |

Generated `reports/` and `node_modules/` content should not be edited as source. Add source changes under `src/`, feature behavior under `tests/acceptance/features/`, unit coverage under `tests/unit/`, and reusable maintenance scripts under `scripts/`.

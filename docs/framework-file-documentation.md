# Framework file documentation

This guide describes the maintained implementation of the Playwright, TypeScript, and Cucumber framework. It complements the runnable overview in [README.md](../README.md).

## Runtime flow

1. `cucumber.mjs` defines the default and `single` profiles, creates a run ID, and imports feature steps plus support modules.
2. `src/support/hooks.ts` assigns typed test data, creates browser/API resources selected by scenario tags, and cleans them up afterward.
3. Cucumber executes `tests/acceptance/features/**/*.feature` through `tests/acceptance/steps/**/*.ts`.
4. UI steps use `src/pageObjectFactory/PageManager.ts`; API steps use `src/api/ApiManager.ts`.
5. Page objects reuse `src/base/BasePage.ts`; API services reuse `src/api/core/BaseApiClient.ts`.
6. Hooks capture failure evidence, record retry attempts, and close scenario resources independently.

`IActions` defines the common UI contract using string selectors and tool-independent options, including named-button clicks, text-matched container interactions and assertions, scrolling, page-load waits, dialog handling, window switching, file selection inspection, form-control validity, and download filename retrieval. `BasePage` implements that contract and keeps Playwright-specific capabilities such as frame resolution, locator objects, and browser event handling behind the adapter. A future WebdriverIO adapter can implement the same contract without exposing Playwright types. Existing page objects that pass Playwright locator instances will need to use string selectors to depend only on this contract.

## Project and tooling files

| File | Purpose |
| --- | --- |
| `package.json` | Declares dependencies and test, lint, format, report, browser, environment, mobile, and cleanup commands. |
| `package-lock.json` | Locks dependency versions for reproducible `npm ci` installs. |
| `tsconfig.json` | Uses strict ES2022 TypeScript settings for `src`, `tests`, and `scripts`. |
| `cucumber.mjs` | Defines default/single profiles, parallel workers, retry filtering, imports, and report formatters. |
| `biome.json` | Configures repository linting and formatting behavior. |
| `generate-report.cjs` | Loads the HTML reporter and converts Cucumber JSON into `reports/html-report/`. |
| `.gitignore` | Excludes dependencies, generated reports/artifacts, build output, and environment files. |
| `.github/workflows/e2e-pipeline.yml` | Runs static/unit checks, smoke or cross-browser E2E suites, report generation, verification, and artifact upload. |
| `.vscode/launch.json` | Debugs the current feature or scenario using the `single` Cucumber profile. |
| `.vscode/settings.json` | Configures Cucumber VS Code discovery, glue paths, and parameter types. |
| `LICENSE` | Contains the Apache License 2.0 text; package metadata declares `Apache-2.0`. |

## Environment and configuration

| File | Purpose |
| --- | --- |
| `env/.env.dev` | Development UI/API and runtime settings. |
| `env/.env.qa` | QA UI/API and runtime settings. |
| `env/.env.staging` | Staging UI/API and runtime settings. |
| `env/.env.prod` | Production UI/API and runtime settings. |
| `env/.env.local` | Local headed-browser and runtime settings. |
| `src/support/config.ts` | Selects `ENV`, merges environment files and process variables, validates settings, and exports typed `config`. |

Precedence is: optional `env/.env`, selected `env/.env.<ENV>`, then process environment. `ENV` itself is read only from the process and defaults to `qa`.

`SIGNUP_BASE_URL` is used by AutomationExercise account, product, contact, cart, and home page objects; its code fallback is `https://automationexercise.com`. The checked-in environment profiles leave it unset. `AUTOMATION_PRACTICE_URL` is used by practice-form and file-handling page objects; its code fallback is `https://testautomationpractice.blogspot.com/`. `BASE_URL` defaults to SauceDemo but is not used by current page objects.

## Gherkin feature specifications

| File | Purpose |
| --- | --- |
| `tests/acceptance/features/ui/login.feature` | Covers AutomationExercise registered-user login/logout/account deletion, invalid login, duplicate-email signup, and login/signup form visibility. |
| `tests/acceptance/features/ui/user_sign_up.feature` | Covers successful account registration with personal, account, and address details using a scenario outline. |
| `tests/acceptance/features/ui/checkout.feature` | Covers guest checkout gating, registered-user address review, payments, order confirmation, account cleanup, and invoice download. |
| `tests/acceptance/features/ui/contact_and_test_cases.feature` | Covers Contact Us form submission with an attachment and navigation to the published test-case page. |
| `tests/acceptance/features/ui/products.feature` | Covers product listing/details, search, category and brand filters, and product reviews. |
| `tests/acceptance/features/ui/shopping_cart.feature` | Covers cart totals, custom quantity, removal, login persistence, cart subscriptions, and recommended products. |
| `tests/acceptance/features/ui/home_page.feature` | Covers home-page subscription and scroll-to-top behavior with and without the arrow control. |
| `tests/acceptance/features/api/user_api.feature` | Defines JSONPlaceholder user retrieval and creation behavior. |
| `tests/acceptance/features/ui/iframe_demo.feature` | Defines single-iframe editing and nested-frame text verification. |
| `tests/acceptance/features/ui/windows_demo.feature` | Defines popup-tab opening, switching, closing, and parent-tab return behavior. |
| `tests/acceptance/features/ui/practice_forms.feature` | Defines valid form completion, required-name validation, reversed date-range rejection, and input limits. |
| `tests/acceptance/features/ui/file_handling.feature` | Defines single/multiple file selection and text/PDF download behavior. |

## Step definitions

| File | Purpose |
| --- | --- |
| `tests/acceptance/steps/ui/login.steps.ts` | Maps login phrases to navigation, credential entry, and login assertions. |
| `tests/acceptance/steps/ui/user_sign_up.step.ts` | Maps registration phrases and Gherkin data tables to account and address form actions. |
| `tests/acceptance/steps/ui/home_page.steps.ts` | Maps home-page subscription and scroll phrases to page-object actions. |
| `tests/acceptance/steps/ui/contact_and_test_cases.steps.ts` | Maps Contact Us and test-case page phrases to page-object actions. |
| `tests/acceptance/steps/ui/products.steps.ts` | Maps product discovery, category, brand, and review phrases to page objects. |
| `tests/acceptance/steps/ui/shopping_cart.steps.ts` | Maps cart-specific phrases to page-object actions and assertions. |
| `tests/acceptance/steps/ui/checkout.steps.ts` | Maps checkout phrases to cart, shipping, summary, and confirmation actions. |
| `tests/acceptance/steps/api/user_api.steps.ts` | Maps API phrases to user-service calls and Zod/status assertions. |
| `tests/acceptance/steps/ui/iframe_demo.steps.ts` | Maps iframe phrases to frame navigation and text actions. |
| `tests/acceptance/steps/ui/windows_demo.steps.ts` | Maps popup-tab phrases to tab lifecycle actions. |
| `tests/acceptance/steps/ui/practice_forms.steps.ts` | Maps practice-form phrases to page-object actions. |
| `tests/acceptance/steps/ui/file_handling.steps.ts` | Maps upload/download phrases to file-handling actions. |

Step definitions should translate Gherkin inputs and delegate behavior to page objects or API services.

## Test data

| File | Purpose |
| --- | --- |
| `src/testData/test-data-fixtures.ts` | Defines typed practice-form/file fixtures and exposes a frozen aggregate fixture object. |
| `src/testData/practiceForms.testdata.json` | Contains form values, date values, and negative/length expectations. |
| `src/testData/fileHandling.testdata.json` | Contains in-memory upload payloads and text/PDF download expectations. |

The Cucumber `Before` hook assigns `testDataFixtures` to each scenario World. Page objects receive the relevant typed fixture from `PageManager`.

## UI base and page-object layer

Page classes keep selector definitions in class-level fields and pass those fields to the shared page actions from interaction methods. Do not define selectors inline in interaction methods or access Playwright `Page`/`Locator` APIs directly from page classes.

| File | Purpose |
| --- | --- |
| `src/base/BasePage.ts` | Provides navigation, retrying goto, window/tab switching, frame resolution, locator actions, file/download helpers, form-control validity, waits, and assertion helpers. |
| `src/base/IActions.ts` | Declares the `IActions` driver-neutral UI contract, including named-button and text-matched container actions, scroll/page waits, dialog handling, window switching, file-selection and download results, plus shared options and file-upload input types for base-page implementations. |
| `src/pageObjectFactory/PageManager.ts` | Lazily creates all page objects and supplies a shared active-page holder plus typed test data. |
| `src/support/page-holder.ts` | Defines the mutable active-page reference used after tab/window changes. |
| `src/pages/AuthPage.ts` | Encapsulates AutomationExercise login, logout, account deletion, and authentication form assertions. |
| `src/pages/SignUpPage.ts` | Encapsulates AutomationExercise registration form submission, account details, address details, and duplicate-email validation. |
| `src/pages/HomePage.ts` | Encapsulates AutomationExercise home, test-case, recommendation, subscription, and scroll operations. |
| `src/pages/ContactUsPage.ts` | Encapsulates Contact Us form validation, attachment upload, submission confirmation, and return navigation. |
| `src/pages/ProductsPage.ts` | Encapsulates product listing/details, search, category/brand navigation, reviews, quantity, and cart addition. |
| `src/pages/CartPage.ts` | Encapsulates cart item/quantity/removal checks, subscription, and guest checkout registration/login behavior. |
| `src/pages/CheckoutPage.ts` | Verifies delivery/invoice addresses, submits payment, checks order confirmation, and verifies invoice download. |
| `src/pages/IframeSandboxPage.ts` | Encapsulates single and nested iframe interactions. |
| `src/pages/WindowsDemoPage.ts` | Encapsulates popup-tab behavior. |
| `src/pages/PracticeFormsPage.ts` | Encapsulates practice-site form controls, date ranges, required validation, and length limits. |
| `src/pages/FileHandlingPage.ts` | Encapsulates in-memory file uploads and generated text/PDF downloads. |
| `src/assertions/UiAssertions.ts` | Wraps Playwright locator/page assertions with framework timeouts. |

## API layer

| File | Purpose |
| --- | --- |
| `src/api/ApiManager.ts` | Lazily creates and exposes API service objects for a scenario request context. |
| `src/api/core/BaseApiClient.ts` | Implements GET/POST/PUT/PATCH/DELETE, request timing, timeout override, JSON parsing, and status helpers. |
| `src/api/models/user.model.ts` | Defines Zod request/response contracts and inferred TypeScript types. |
| `src/api/services/UserService.ts` | Implements user GET, POST, and DELETE operations. |
| `src/assertions/ApiAssertions.ts` | Provides status, success, header, JSON-property, array-size, and Zod contract assertions. |

## Cucumber and scenario support

| File | Purpose |
| --- | --- |
| `src/support/custom-world.ts` | Defines scenario-scoped browser, context, page, page-manager, API context, API manager, response, and test data. |
| `src/support/hooks.ts` | Creates tag-selected resources, starts tracing when enabled, sets timeouts, captures artifacts, records retries, and cleans up. |
| `src/support/browser-factory.ts` | Launches Chromium, Firefox, or WebKit and creates desktop/device context options plus optional video recording. |
| `src/support/scenario-resources.ts` | Resolves whether a scenario needs browser and/or API resources from tags. |
| `src/support/artifact-naming.ts` | Builds collision-resistant screenshot, trace, and video names. |
| `src/support/scenario-artifacts.ts` | Captures/attaches failure screenshots, enabled traces and API response text; retains failed videos and removes passing videos. |
| `src/support/navigation-retry.ts` | Retries recognized transient navigation network failures once and logs structured retry events. |
| `src/support/retry-metrics.ts` | Writes run-specific retry JSONL records and calculates retry metrics. |
| `src/support/teardown-actions.ts` | Runs cleanup operations independently and aggregates failures. |
| `src/support/cucumber-report-verifier.ts` | Rejects failed/skipped/pending/undefined/ambiguous scenarios or hook failures in Cucumber JSON. |

## Scripts

| File | Purpose |
| --- | --- |
| `scripts/report-retries.ts` | Reads run retry metrics and Cucumber JSON, prints retry statistics, and fails if any retry occurred. |
| `scripts/verify-cucumber-report.ts` | Loads Cucumber JSON and fails for unsuccessful scenarios or an insufficient scenario count. |

## Unit tests

| File | Purpose |
| --- | --- |
| `tests/unit/browser-factory.test.ts` | Tests launch/context options and transient navigation retry behavior. |
| `tests/unit/scenario-resources.test.ts` | Tests UI-only, hybrid UI/API, and API-only resource selection. |
| `tests/unit/artifact-naming.test.ts` | Tests feature and attempt isolation for artifact names. |
| `tests/unit/scenario-artifacts.test.ts` | Tests failure evidence, trace/video handling, and passing-video cleanup. |
| `tests/unit/retry-metrics.test.ts` | Tests retry JSONL, counts, scenario totals, and retry rate. |
| `tests/unit/config-validation.test.ts` | Tests invalid browser, boolean, timeout, device, and environment configuration. |
| `tests/unit/teardown-actions.test.ts` | Tests independent cleanup and aggregated teardown failures. |
| `tests/unit/cucumber-report-verifier.test.ts` | Tests report rejection and scenario-count validation. |
| `tests/unit/user-api-contract.test.ts` | Tests Zod request/response contracts for valid and invalid payloads. |

## Runtime-generated directories

| Path | Purpose |
| --- | --- |
| `reports/cucumber-report.html` | Cucumber HTML report. |
| `reports/cucumber-report.json` | Cucumber JSON report consumed by verification and report generation. |
| `reports/cucumber-retries-<run-id>.jsonl` | Run-specific retry attempt records. |
| `reports/screenshots/` | Failure screenshots. |
| `reports/traces/` | Failure trace ZIP files when tracing is enabled. |
| `reports/videos/` | Retained failed-scenario videos; passing videos are deleted. |
| `reports/html-report/` | Expanded HTML report. |
| `reports/allure-results/` | Raw Allure result files. |
| `reports/allure-report/` | Generated Allure report. |

Generated `reports/` content and `node_modules/` are runtime/dependency content, not maintained source. Make implementation changes under `src/`, behavior changes under `tests/acceptance/features/`, bindings under `tests/acceptance/steps/`, and unit coverage under `tests/unit/`.

import { After, AfterAll, Before, Status, setDefaultTimeout } from '@cucumber/cucumber';
import { type Browser, request } from '@playwright/test';
import { ApiManager } from '../api/ApiManager';
import { PageManager } from '../pageObjectFactory/PageManager';
import { testDataFixtures } from '../testData/test-data-fixtures';
import { createArtifactName } from './artifact-naming';
import { BrowserFactory } from './browser-factory';
import { config } from './config';
import type { CustomWorld } from './custom-world';
import { recordRetry } from './retry-metrics';
import { ScenarioArtifactFixture } from './scenario-artifacts';
import { getScenarioResources } from './scenario-resources';
import { runTeardownActions } from './teardown-actions';

setDefaultTimeout(config.cucumberTimeout);

let browser: Browser | undefined;

AfterAll(async () => {
  if (browser) {
    await browser.close();
  }
});

Before(async function (this: CustomWorld, scenario) {
  this.testData = testDataFixtures;
  const tags = scenario.pickle.tags.map((tag) => tag.name);
  const resources = getScenarioResources(tags);

  if (resources.api) {
    this.apiContext = await request.newContext({
      baseURL: config.apiBaseUrl,
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });
    this.apiManager = new ApiManager(this.apiContext);
  }

  if (!resources.browser) {
    return;
  }

  if (!browser) {
    browser = await BrowserFactory.getBrowser();
  }

  this.browser = browser;
  const contextOptions = BrowserFactory.getContextOptions();
  this.context = await browser.newContext(contextOptions);
  this.context.setDefaultTimeout(config.uiTimeout);
  this.context.setDefaultNavigationTimeout(config.uiTimeout);

  // Start Playwright tracing for this scenario's context when enabled
  if (config.enableTracing) {
    await this.context.tracing.start({
      screenshots: true,
      snapshots: true,
      sources: true,
    });
  }

  this.page = await this.context.newPage();
  // Scoped strictly to this scenario's thread:
  this.pageManager = new PageManager(this.page, this.testData);
});

After(async function (this: CustomWorld, scenario) {
  const isFailed = scenario.result?.status === Status.FAILED;
  const activePage = this.pageManager?.page ?? this.page;
  const context = this.context;
  const artifactName = createArtifactName(
    scenario.gherkinDocument.uri ?? 'feature',
    scenario.pickle.name,
    scenario.pickle.id,
    scenario.testCaseStartedId,
  );
  const failures: Error[] = [];
  const artifacts = new ScenarioArtifactFixture({
    isFailed,
    artifactName,
    page: activePage,
    context,
    lastResponse: this.lastResponse,
    enableTracing: config.enableTracing,
    recordVideo: config.recordVideo,
    attach: async (data, mediaType) => {
      if (typeof data === 'string') {
        await this.attach(data, mediaType);
      } else {
        await this.attach(data, mediaType);
      }
    },
  });

  const attempt = async (operation: string, action: () => Promise<void>): Promise<void> => {
    failures.push(...(await runTeardownActions([{ operation, run: action }])));
  };

  if (isFailed && scenario.willBeRetried) {
    const retryRecord = {
      featureUri: scenario.gherkinDocument.uri ?? 'feature',
      scenarioName: scenario.pickle.name,
      pickleId: scenario.pickle.id,
      failedAttemptId: scenario.testCaseStartedId,
    };

    console.warn(
      `[Retry] Failed attempt will be retried: ${retryRecord.featureUri} - ${retryRecord.scenarioName}`,
    );
    await attempt('record retry metric', async () => {
      const runId = process.env.CUCUMBER_RUN_ID;
      if (!runId) {
        throw new Error('CUCUMBER_RUN_ID was not set for this Cucumber run.');
      }
      recordRetry(runId, retryRecord);
    });
  }

  try {
    await artifacts.captureBeforeTeardown();
  } finally {
    await attempt('close scenario page', async () => {
      if (activePage && !activePage.isClosed()) {
        await activePage.close();
      }
    });
    await attempt('close scenario browser context', async () => {
      if (context) {
        await context.close();
      }
    });
    await attempt('dispose API request context', async () => {
      if (this.apiContext) {
        await this.apiContext.dispose();
      }
    });
  }

  await artifacts.finalizeVideoAfterTeardown();
  failures.push(...artifacts.errors);

  if (failures.length > 0) {
    throw new AggregateError(
      failures,
      `Scenario teardown encountered ${failures.length} error(s): ${scenario.pickle.name}`,
    );
  }
});

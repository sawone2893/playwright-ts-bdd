import { randomUUID } from 'node:crypto';
import { config } from './src/support/config.ts';

process.env.CUCUMBER_RUN_ID ??= randomUUID();
console.log(`[Cucumber] Retry metrics run ID: ${process.env.CUCUMBER_RUN_ID}`);

const common = {
  import: ['tests/acceptance/steps/**/*.ts', 'src/support/**/*.ts'],
};

const defaultProfile = {
  ...common,
  paths: ['tests/acceptance/features/**/*.feature'],
  format: [
    'progress',
    'summary',
    'html:reports/cucumber-report.html',
    'json:reports/cucumber-report.json',
    'allure-cucumberjs/reporter',
  ],
  formatOptions: {
    resultsDir: 'reports/allure-results',
  },
  parallel: config.parallelWorkers,
  retry: config.retryCount,
  retryTagFilter: '@flaky',
};

const single = {
  ...common,
  format: ['progress', 'summary', 'allure-cucumberjs/reporter'],
  parallel: 1,
  retry: 0,
};

export { defaultProfile as default, single };

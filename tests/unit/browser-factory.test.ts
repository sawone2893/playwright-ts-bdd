import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { chromium, firefox, type LaunchOptions, webkit } from '@playwright/test';
import { BrowserFactory } from '../../src/support/browser-factory';
import { type BrowserType, config } from '../../src/support/config';
import {
  classifyTransientNavigationFailure,
  type NavigationRetryEvent,
  navigateWithTransientRetry,
} from '../../src/support/navigation-retry';

const launchers = { chromium, firefox, webkit };
const chromiumArgs = ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'];

for (const browserName of Object.keys(launchers) as BrowserType[]) {
  test(`${browserName} receives the appropriate launch options`, async () => {
    let receivedOptions: unknown;
    const launchMock = mock.method(
      launchers[browserName],
      'launch',
      async (options: LaunchOptions | undefined) => {
        receivedOptions = options;
        throw new Error('Intercepted browser launch');
      },
    );

    try {
      await assert.rejects(BrowserFactory.getBrowser(browserName), /Intercepted browser launch/);
    } finally {
      launchMock.mock.restore();
    }

    const expectedOptions = {
      headless: config.headless,
      slowMo: config.slowMo,
      ...(browserName === 'chromium' ? { args: chromiumArgs } : {}),
    };

    assert.deepEqual(receivedOptions, expectedOptions);
  });
}

test('video recording follows the configured setting', () => {
  const contextOptions = BrowserFactory.getContextOptions();

  assert.equal('recordVideo' in contextOptions, config.recordVideo);
});

test('context options reject an unknown device instead of using desktop defaults', () => {
  assert.throws(
    () => BrowserFactory.getContextOptions('iphone-typo'),
    /DEVICE must be a Playwright device profile/,
  );
});

test('navigation retry is limited to classified transport failures', async () => {
  const transientError = new Error('page.goto: net::ERR_CONNECTION_RESET at https://app.test/');
  const events: NavigationRetryEvent[] = [];
  let calls = 0;
  const page = {
    goto: async () => {
      calls += 1;
      if (calls === 1) throw transientError;
      return null;
    },
  };

  await navigateWithTransientRetry(
    page,
    'https://app.test/path?secret=hidden',
    { waitUntil: 'domcontentloaded', timeout: 1000 },
    (event) => events.push(event),
  );

  assert.equal(calls, 2);
  assert.equal(events.length, 1);
  assert.equal(events[0]?.event, 'navigation.retry');
  assert.equal(events[0]?.failureCode, 'ERR_CONNECTION_RESET');
  assert.equal(events[0]?.serviceId, 'app.test');
  assert.equal(JSON.stringify(events[0]).includes('secret'), false);
});

test('navigation does not retry application, certificate, or generic timeout failures', async () => {
  const errors = [
    new Error('page.goto: net::ERR_CERT_AUTHORITY_INVALID'),
    new Error('page.goto: Timeout 1000ms exceeded.'),
  ];

  for (const error of errors) {
    let calls = 0;
    const page = {
      goto: async () => {
        calls += 1;
        throw error;
      },
    };

    await assert.rejects(
      navigateWithTransientRetry(
        page,
        'https://app.test/',
        { waitUntil: 'domcontentloaded', timeout: 1000 },
        () => assert.fail('Unexpected retry event.'),
      ),
      (actual) => actual === error,
    );
    assert.equal(calls, 1);
  }
});

test('navigation does not retry after an HTTP error response resolves', async () => {
  let calls = 0;
  const page = {
    goto: async () => {
      calls += 1;
      return { status: () => 503 };
    },
  };

  await navigateWithTransientRetry(
    page,
    'https://app.test/',
    { waitUntil: 'domcontentloaded', timeout: 1000 },
    () => assert.fail('HTTP response statuses do not trigger navigation retries.'),
  );

  assert.equal(calls, 1);
});

test('navigation records a failed retry and rethrows the retry failure', async () => {
  const firstError = new Error('net::ERR_CONNECTION_RESET');
  const secondError = new Error('net::ERR_CONNECTION_REFUSED');
  const events: NavigationRetryEvent[] = [];
  let calls = 0;
  const page = {
    goto: async () => {
      calls += 1;
      throw calls === 1 ? firstError : secondError;
    },
  };

  await assert.rejects(
    navigateWithTransientRetry(
      page,
      'https://app.test/',
      { waitUntil: 'domcontentloaded', timeout: 1000 },
      (event) => events.push(event),
    ),
    (actual) => actual === secondError,
  );

  assert.equal(calls, 2);
  assert.deepEqual(
    events.map((event) => event.event),
    ['navigation.retry', 'navigation.retry.failed'],
  );
  assert.equal(events[1]?.failureCode, 'ERR_CONNECTION_REFUSED');
});

test('navigation error classifier excludes unrecognized and generic timeout errors', () => {
  assert.equal(
    classifyTransientNavigationFailure(new Error('net::ERR_CONNECTION_RESET')),
    'ERR_CONNECTION_RESET',
  );
  assert.equal(classifyTransientNavigationFailure(new Error('Timeout 5000ms exceeded')), undefined);
  assert.equal(
    classifyTransientNavigationFailure(new Error('net::ERR_CERT_AUTHORITY_INVALID')),
    undefined,
  );
});

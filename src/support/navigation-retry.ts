import type { Page } from '@playwright/test';
import { config } from './config';

const transientNavigationErrorCodes = new Set([
  'ERR_CONNECTION_RESET',
  'ERR_CONNECTION_CLOSED',
  'ERR_CONNECTION_REFUSED',
  'ERR_CONNECTION_TIMED_OUT',
  'ERR_NETWORK_CHANGED',
  'NS_ERROR_NET_RESET',
  'NS_ERROR_NET_TIMEOUT',
  'NS_ERROR_NET_INTERRUPT',
]);

const maxNavigationAttempts = 2;

export interface NavigationRetryEvent {
  timestamp: string;
  level: 'warn' | 'error';
  event: 'navigation.retry' | 'navigation.retry.failed';
  runId: string;
  environment: string;
  browser: string;
  workerId: string;
  serviceId: string;
  attempt: number;
  maxAttempts: number;
  failureCode: string;
}

export type NavigationRetryLogger = (event: NavigationRetryEvent) => void;
type GotoOptions = NonNullable<Parameters<Page['goto']>[1]>;

interface NavigablePage {
  goto(url: string, options: GotoOptions): Promise<unknown>;
}

export function classifyTransientNavigationFailure(error: unknown): string | undefined {
  const message = error instanceof Error ? error.message : String(error);
  const match = /\b(?:net::)?(ERR_[A-Z0-9_]+|NS_ERROR_NET_[A-Z0-9_]+)\b/i.exec(message);
  const code = match?.[1]?.toUpperCase();

  return code && transientNavigationErrorCodes.has(code) ? code : undefined;
}

function getServiceId(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return 'unknown';
  }
}

function logRetryEvent(event: NavigationRetryEvent): void {
  const serialized = JSON.stringify(event);
  if (event.level === 'error') {
    console.error(serialized);
  } else {
    console.warn(serialized);
  }
}

export async function navigateWithTransientRetry(
  page: NavigablePage,
  url: string,
  options: GotoOptions,
  logEvent: NavigationRetryLogger = logRetryEvent,
): Promise<void> {
  try {
    await page.goto(url, options);
  } catch (error) {
    const failureCode = classifyTransientNavigationFailure(error);
    if (!failureCode) throw error;

    const context = {
      timestamp: new Date().toISOString(),
      runId: process.env.CUCUMBER_RUN_ID || 'local',
      environment: config.env,
      browser: config.browser,
      workerId: process.env.CUCUMBER_WORKER_ID || '0',
      serviceId: getServiceId(url),
      attempt: 2,
      maxAttempts: maxNavigationAttempts,
      failureCode,
    };

    logEvent({ ...context, level: 'warn', event: 'navigation.retry' });
    try {
      await page.goto(url, options);
    } catch (retryError) {
      const retryFailureCode =
        classifyTransientNavigationFailure(retryError) ??
        (retryError instanceof Error ? retryError.name : 'UnknownError');
      logEvent({
        ...context,
        timestamp: new Date().toISOString(),
        level: 'error',
        event: 'navigation.retry.failed',
        failureCode: retryFailureCode,
      });
      throw retryError;
    }
  }
}

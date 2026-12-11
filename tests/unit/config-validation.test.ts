import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const configModuleUrl = new URL('../../src/support/config.ts', import.meta.url).href;

const loadConfig = (overrides: NodeJS.ProcessEnv, workingDirectory = process.cwd()) =>
  spawnSync(
    process.execPath,
    [
      '--import',
      'tsx',
      '--input-type=module',
      '-e',
      `process.chdir(${JSON.stringify(workingDirectory)}); await import(${JSON.stringify(configModuleUrl)});`,
    ],
    {
      cwd: process.cwd(),
      encoding: 'utf8',
      env: { ...process.env, ENV: 'qa', ...overrides },
      timeout: 10000,
    },
  );

test('configuration rejects an unsupported browser', () => {
  const result = loadConfig({ BROWSER: 'safari' });

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Invalid configuration: BROWSER/);
});

test('configuration rejects an invalid boolean', () => {
  const result = loadConfig({ HEADLESS: 'yes' });

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /HEADLESS must be "true" or "false"/);
});

test('configuration rejects a non-positive API timeout', () => {
  const result = loadConfig({ API_TIMEOUT: '0' });

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /API_TIMEOUT must be a whole number/);
});

test('configuration rejects a non-positive UI timeout', () => {
  const result = loadConfig({ UI_TIMEOUT: '0' });

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /UI_TIMEOUT must be a whole number/);
});

test('configuration requires the UI timeout to be less than the Cucumber timeout', () => {
  const result = loadConfig({ TIMEOUT: '5000', UI_TIMEOUT: '5000' });

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /UI_TIMEOUT must be less than TIMEOUT/);
});

test('CI configuration rejects an unknown Playwright device profile', () => {
  const result = loadConfig({ CI: 'true', DEVICE: 'iphone-typo' });

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /DEVICE must be a Playwright device profile/);
});

test('CI configuration rejects a missing selected environment file', () => {
  const workingDirectory = mkdtempSync(join(tmpdir(), 'playwright-config-'));

  try {
    const result = loadConfig({ CI: 'true', ENV: 'qa' }, workingDirectory);

    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /CI requires the selected environment file to exist/);
  } finally {
    rmSync(workingDirectory, { recursive: true, force: true });
  }
});

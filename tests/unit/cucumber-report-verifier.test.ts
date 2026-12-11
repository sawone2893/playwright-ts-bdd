import assert from 'node:assert/strict';
import { test } from 'node:test';
import { verifyCucumberReport } from '../../src/support/cucumber-report-verifier';

test('Cucumber report rejects skipped scenario steps', () => {
  const verification = verifyCucumberReport([
    {
      elements: [
        {
          type: 'scenario',
          name: 'Skipped scenario',
          steps: [{ name: 'a step', result: { status: 'skipped' } }],
        },
      ],
    },
  ]);

  assert.equal(verification.scenarioCount, 1);
  assert.equal(verification.issues.length, 1);
  assert.equal(verification.issues[0].status, 'skipped');
});

test('Cucumber report rejects failed after hooks', () => {
  const verification = verifyCucumberReport([
    {
      elements: [
        {
          type: 'scenario',
          name: 'Hook failure',
          steps: [
            {
              keyword: 'After ',
              hidden: true,
              result: { status: 'failed', error_message: 'cleanup failed' },
            },
          ],
        },
      ],
    },
  ]);

  assert.equal(verification.issues[0].kind, 'hook');
  assert.equal(verification.issues[0].name, 'After');
  assert.match(verification.issues[0].detail ?? '', /cleanup failed/);
});

test('Cucumber report requires a minimum scenario count', () => {
  const verification = verifyCucumberReport([], 1);

  assert.equal(verification.scenarioCount, 0);
  assert.equal(verification.issues[0].status, 'insufficient-scenario-count');
});

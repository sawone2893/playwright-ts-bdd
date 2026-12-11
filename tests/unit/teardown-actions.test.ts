import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { runTeardownActions } from '../../src/support/teardown-actions';

test('teardown continues cleanup actions after trace attachment fails', async () => {
  const actionsRun: string[] = [];
  const errorLog = mock.method(console, 'error', () => undefined);

  let failures: Error[];
  try {
    failures = await runTeardownActions([
      {
        operation: 'attach failure trace',
        run: async () => {
          actionsRun.push('attach trace');
          throw new Error('attachment unavailable');
        },
      },
      {
        operation: 'close page',
        run: async () => {
          actionsRun.push('page');
        },
      },
      {
        operation: 'close context',
        run: async () => {
          actionsRun.push('context');
        },
      },
    ]);
  } finally {
    errorLog.mock.restore();
  }

  assert.deepEqual(actionsRun, ['attach trace', 'page', 'context']);
  assert.equal(failures.length, 1);
  assert.match(failures[0].message, /attach failure trace failed: attachment unavailable/);
});

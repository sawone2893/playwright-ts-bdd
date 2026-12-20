import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { test } from 'node:test';
import { ScenarioArtifactFixture } from '../../src/support/scenario-artifacts';

test('scenario artifact fixture captures failures and finalizes video after teardown', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'scenario-artifacts-'));
  const screenshotsDirectory = path.join(root, 'screenshots');
  const tracesDirectory = path.join(root, 'traces');
  const videosDirectory = path.join(root, 'videos');
  const temporaryVideoPath = path.join(root, 'recorded.webm');
  fs.writeFileSync(temporaryVideoPath, 'video');

  let pageClosed = false;
  let contextClosed = false;
  const attached: Array<{ data: string | Buffer; mediaType: string }> = [];
  const fixture = new ScenarioArtifactFixture({
    isFailed: true,
    artifactName: 'feature_scenario',
    enableTracing: true,
    recordVideo: true,
    screenshotsDirectory,
    tracesDirectory,
    videosDirectory,
    attach: async (data, mediaType) => {
      attached.push({ data, mediaType });
    },
    lastResponse: {
      status: () => 500,
      url: () => 'https://example.test/api',
      text: async () => 'response body',
    },
    page: {
      isClosed: () => pageClosed,
      screenshot: async ({ path: screenshotPath }) => {
        fs.writeFileSync(screenshotPath, 'screenshot');
        return Buffer.from('screenshot');
      },
      video: () => ({
        path: async () => {
          assert.equal(pageClosed, true);
          assert.equal(contextClosed, true);
          return temporaryVideoPath;
        },
      }),
    },
    context: {
      tracing: {
        stop: async (options) => {
          assert.ok(options?.path);
          fs.writeFileSync(options.path, 'trace');
        },
      },
    },
  });

  try {
    await fixture.captureBeforeTeardown();
    assert.deepEqual(fixture.errors, []);
    assert.equal(fs.existsSync(path.join(screenshotsDirectory, 'feature_scenario.png')), true);
    assert.equal(fs.existsSync(path.join(tracesDirectory, 'feature_scenario.zip')), true);

    pageClosed = true;
    contextClosed = true;
    await fixture.finalizeVideoAfterTeardown();

    assert.deepEqual(fixture.errors, []);
    assert.equal(fs.existsSync(path.join(videosDirectory, 'feature_scenario.webm')), true);
    assert.equal(fs.existsSync(temporaryVideoPath), false);
    assert.deepEqual(
      attached.map(({ mediaType }) => mediaType),
      ['text/plain', 'image/png', 'application/zip', 'video/webm'],
    );
    assert.equal(
      attached[0].data,
      'Status: 500\nURL: https://example.test/api\nBody:\nresponse body',
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

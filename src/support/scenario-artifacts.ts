import * as fs from 'node:fs';
import * as path from 'node:path';

interface ScenarioArtifactPage {
  isClosed(): boolean;
  screenshot(options: { path: string; fullPage: boolean }): Promise<Buffer>;
  video(): ScenarioArtifactVideo | null;
}

interface ScenarioArtifactVideo {
  path(): Promise<string>;
}

interface ScenarioArtifactContext {
  tracing: {
    stop(options?: { path: string }): Promise<void>;
  };
}

interface ScenarioArtifactResponse {
  status(): number;
  url(): string;
  text(): Promise<string>;
}

export type ScenarioArtifactAttachment = (
  data: string | Buffer,
  mediaType: string,
) => Promise<void>;

export interface ScenarioArtifactOptions {
  isFailed: boolean;
  artifactName: string;
  page?: ScenarioArtifactPage;
  context?: ScenarioArtifactContext;
  lastResponse?: ScenarioArtifactResponse;
  enableTracing: boolean;
  recordVideo: boolean;
  attach: ScenarioArtifactAttachment;
  screenshotsDirectory?: string;
  tracesDirectory?: string;
  videosDirectory?: string;
}

export class ScenarioArtifactFixture {
  private readonly failures: Error[] = [];
  private video?: ScenarioArtifactVideo;

  constructor(private readonly options: ScenarioArtifactOptions) {}

  async captureBeforeTeardown(): Promise<void> {
    const {
      isFailed,
      artifactName,
      page,
      context,
      lastResponse,
      enableTracing,
      recordVideo,
      attach,
    } = this.options;

    if (isFailed && lastResponse) {
      await this.attempt('attach last API response', async () => {
        const responseBody = await lastResponse.text();
        await attach(
          `Status: ${lastResponse.status()}\nURL: ${lastResponse.url()}\nBody:\n${responseBody}`,
          'text/plain',
        );
      });
    }

    if (isFailed && page && !page.isClosed()) {
      await this.attempt('capture failure screenshot', async () => {
        const screenshotsDirectory =
          this.options.screenshotsDirectory ?? path.resolve('reports/screenshots');
        fs.mkdirSync(screenshotsDirectory, { recursive: true });

        const screenshot = await page.screenshot({
          path: path.join(screenshotsDirectory, `${artifactName}.png`),
          fullPage: true,
        });
        await attach(screenshot, 'image/png');
      });
    }

    if (context && enableTracing) {
      if (isFailed) {
        let tracePath: string | undefined;
        await this.attempt('save failure trace', async () => {
          const tracesDirectory = this.options.tracesDirectory ?? path.resolve('reports/traces');
          fs.mkdirSync(tracesDirectory, { recursive: true });

          const outputPath = path.join(tracesDirectory, `${artifactName}.zip`);
          await context.tracing.stop({ path: outputPath });
          tracePath = outputPath;
          console.log(`Trace saved: ${outputPath}`);
        });

        if (tracePath) {
          const savedTracePath = tracePath;
          await this.attempt('attach failure trace', async () => {
            await attach(fs.readFileSync(savedTracePath), 'application/zip');
          });
        }
      } else {
        await this.attempt('stop trace', async () => {
          await context.tracing.stop();
        });
      }
    }

    if (recordVideo && page) {
      await this.attempt('resolve scenario video', async () => {
        this.video = page.video() ?? undefined;
      });
    }
  }

  async finalizeVideoAfterTeardown(): Promise<void> {
    if (!this.video) {
      return;
    }

    const { isFailed, artifactName, attach } = this.options;
    let recordedVideoPath: string | undefined;

    await this.attempt('resolve scenario video path', async () => {
      recordedVideoPath = await this.video?.path();
    });

    if (!recordedVideoPath) {
      return;
    }

    const resolvedVideoPath = recordedVideoPath;
    await this.attempt(isFailed ? 'retain failure video' : 'delete passing video', async () => {
      if (!fs.existsSync(resolvedVideoPath)) {
        throw new Error(`Recorded video was not found: ${resolvedVideoPath}`);
      }

      if (!isFailed) {
        fs.unlinkSync(resolvedVideoPath);
        return;
      }

      const videosDirectory = this.options.videosDirectory ?? path.resolve('reports/videos');
      fs.mkdirSync(videosDirectory, { recursive: true });

      const targetVideoPath = path.join(videosDirectory, `${artifactName}.webm`);
      fs.renameSync(resolvedVideoPath, targetVideoPath);
      await attach(fs.readFileSync(targetVideoPath), 'video/webm');
    });
  }

  get errors(): readonly Error[] {
    return this.failures;
  }

  private async attempt(operation: string, action: () => Promise<void>): Promise<void> {
    try {
      await action();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.failures.push(new Error(`${operation} failed: ${message}`));
      console.error(`[ScenarioArtifacts] ${operation} failed`, error);
    }
  }
}

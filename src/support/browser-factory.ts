import {
  type Browser,
  type BrowserContextOptions,
  chromium,
  devices,
  firefox,
  webkit,
} from '@playwright/test';
import { type BrowserType, config } from './config';

export class BrowserFactory {
  static async getBrowser(browserName: BrowserType = config.browser): Promise<Browser> {
    const launchOptions = {
      headless: config.headless,
      slowMo: config.slowMo,
    };

    switch (browserName.toLowerCase()) {
      case 'firefox':
        return await firefox.launch(launchOptions);
      case 'webkit':
        return await webkit.launch(launchOptions);
      case 'chromium':
      default:
        return await chromium.launch({
          ...launchOptions,
          args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
        });
    }
  }

  static getContextOptions(deviceName?: string): BrowserContextOptions {
    const targetDevice = deviceName ?? config.device;

    const videoConfig = config.recordVideo
      ? {
          recordVideo: {
            dir: 'reports/videos/',
            size: { width: 1280, height: 720 },
          },
        }
      : {};

    if (targetDevice !== undefined) {
      if (!Object.hasOwn(devices, targetDevice)) {
        throw new Error(
          `Invalid configuration: DEVICE must be a Playwright device profile; received "${targetDevice}".`,
        );
      }

      return {
        ...devices[targetDevice],
        ...videoConfig,
      };
    }

    return {
      viewport: { width: 1920, height: 1080 },
      ...videoConfig,
    };
  }
}

import { Given, Then, When } from '@cucumber/cucumber';
import type { CustomWorld } from '../../../../src/support/custom-world';

Given('the user opens the practice upload controls', async function (this: CustomWorld) {
  await this.pageManager!.fileHandlingPage.navigateToUploadControls();
});

Given('the user opens the linked file-download page', async function (this: CustomWorld) {
  await this.pageManager!.fileHandlingPage.navigateToDownloadPage();
});

When('the user selects the configured single file', async function (this: CustomWorld) {
  await this.pageManager!.fileHandlingPage.uploadSingleFile();
});

Then(
  'the single-file selection should match the configured test data',
  async function (this: CustomWorld) {
    await this.pageManager!.fileHandlingPage.verifySingleFileSelection();
  },
);

When('the user selects the configured multiple files', async function (this: CustomWorld) {
  await this.pageManager!.fileHandlingPage.uploadMultipleFiles();
});

Then(
  'the multiple-file selection should match the configured test data',
  async function (this: CustomWorld) {
    await this.pageManager!.fileHandlingPage.verifyMultipleFileSelection();
  },
);

Then(
  'both upload controls should be empty and expose the expected multiplicity',
  async function (this: CustomWorld) {
    await this.pageManager!.fileHandlingPage.verifyUploadControlsStartEmpty();
  },
);

When(
  'the user generates and downloads the configured text file',
  async function (this: CustomWorld) {
    await this.pageManager!.fileHandlingPage.generateTextDownload();
  },
);

Then(
  'the downloaded file should match the configured text filename',
  async function (this: CustomWorld) {
    await this.pageManager!.fileHandlingPage.verifyDownloadedFile('text');
  },
);

When(
  'the user generates and downloads the configured PDF file',
  async function (this: CustomWorld) {
    await this.pageManager!.fileHandlingPage.generatePdfDownload();
  },
);

Then(
  'the downloaded file should match the configured PDF filename',
  async function (this: CustomWorld) {
    await this.pageManager!.fileHandlingPage.verifyDownloadedFile('pdf');
  },
);

import { expect } from '@playwright/test';
import { BasePage } from '../base/BasePage';
import { config } from '../support/config';
import type { PageHolder } from '../support/page-holder';
import fileHandlingTestData from '../testData/fileHandling.testdata.json';

type DownloadKind = keyof typeof fileHandlingTestData.downloads;

/** Page object for upload controls and generated text/PDF downloads. */
export class FileHandlingPage extends BasePage {
  private readonly singleFileInput = '#singleFileInput';
  private readonly multipleFilesInput = '#multipleFilesInput';
  private readonly downloadTextInput = '#inputText';
  private readonly generateTextButton = '#generateTxt';
  private readonly generatePdfButton = '#generatePdf';
  private readonly textDownloadLink = '#txtDownloadLink';
  private readonly pdfDownloadLink = '#pdfDownloadLink';
  private lastDownloadedFilename?: string;

  constructor(holder: PageHolder) {
    super(holder);
  }

  async navigateToUploadControls(): Promise<void> {
    await this.goto(config.automationPracticeUrl);
  }

  async navigateToDownloadPage(): Promise<void> {
    const downloadsUrl = new URL('/p/download-files_25.html', config.automationPracticeUrl);
    await this.goto(downloadsUrl.toString());
  }

  async uploadSingleFile(): Promise<void> {
    const file = fileHandlingTestData.singleUpload;
    await this.setInputFiles(this.singleFileInput, {
      name: file.name,
      mimeType: file.mimeType,
      buffer: Buffer.from(file.content),
    });
  }

  async verifySingleFileSelection(): Promise<void> {
    const selectedNames = await this.getSelectedFileNames(this.singleFileInput);
    expect(selectedNames).toEqual([fileHandlingTestData.singleUpload.name]);
    await this.expectToHaveJSProperty(this.singleFileInput, 'multiple', false);
  }

  async uploadMultipleFiles(): Promise<void> {
    const files = fileHandlingTestData.multipleUploads.map((file) => ({
      name: file.name,
      mimeType: file.mimeType,
      buffer: Buffer.from(file.content),
    }));
    await this.setInputFiles(this.multipleFilesInput, files);
  }

  async verifyMultipleFileSelection(): Promise<void> {
    const expectedNames = fileHandlingTestData.multipleUploads.map(({ name }) => name);
    const selectedNames = await this.getSelectedFileNames(this.multipleFilesInput);
    expect(selectedNames).toEqual(expectedNames);
    await this.expectToHaveJSProperty(this.multipleFilesInput, 'multiple', true);
  }

  async verifyUploadControlsStartEmpty(): Promise<void> {
    expect(await this.getSelectedFileNames(this.singleFileInput)).toEqual([]);
    expect(await this.getSelectedFileNames(this.multipleFilesInput)).toEqual([]);
    await this.expectToHaveJSProperty(this.singleFileInput, 'multiple', false);
    await this.expectToHaveJSProperty(this.multipleFilesInput, 'multiple', true);
  }

  async generateTextDownload(): Promise<void> {
    const data = fileHandlingTestData.downloads.text;
    this.lastDownloadedFilename = await this.generateAndDownload(
      data.input,
      this.generateTextButton,
      this.textDownloadLink,
    );
  }

  async generatePdfDownload(): Promise<void> {
    const data = fileHandlingTestData.downloads.pdf;
    this.lastDownloadedFilename = await this.generateAndDownload(
      data.input,
      this.generatePdfButton,
      this.pdfDownloadLink,
    );
  }

  async verifyDownloadedFile(kind: DownloadKind): Promise<void> {
    const expected = fileHandlingTestData.downloads[kind];
    expect(this.lastDownloadedFilename).toBe(expected.filename);
    expect(this.lastDownloadedFilename).toMatch(
      new RegExp(`${expected.extension.replace('.', '\\.')}$`, 'i'),
    );
  }

  private async generateAndDownload(
    content: string,
    generateButton: string,
    downloadLink: string,
  ): Promise<string> {
    await this.write(this.downloadTextInput, content);
    await this.click(generateButton);
    await this.expectToBeVisible(downloadLink);
    const [download] = await Promise.all([
      this.page.waitForEvent('download'),
      this.click(downloadLink),
    ]);
    return download.suggestedFilename();
  }

  private async getSelectedFileNames(selector: string): Promise<string[]> {
    return await this.page
      .locator(selector)
      .evaluate((element: HTMLInputElement) =>
        Array.from(element.files ?? [], (file) => file.name),
      );
  }
}

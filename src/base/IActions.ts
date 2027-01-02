export interface BaseActionOptions {
  timeout?: number;
}

export interface FileUpload {
  name: string;
  mimeType: string;
  buffer: Uint8Array;
}

export interface ChildTextExpectation {
  selector: string;
  expectedText: string | RegExp;
}

/**
 * Driver-neutral UI operations implemented by each automation tool's base page.
 * Selectors are strings so callers don't depend on a driver's locator type.
 */
export interface IActions {
  goto(url: string): Promise<void>;
  getPageTitle(): Promise<string>;
  getPageUrl(): Promise<string>;
  reload(): Promise<void>;
  bringToFront(): Promise<void>;
  closeWindow(): Promise<void>;
  switchToWindow(identifier: string | RegExp): Promise<void>;
  switchToWindowByIndex(index: number): Promise<void>;
  closeActiveWindowAndSwitchToParent(): Promise<void>;

  write(
    selector: string,
    text: string,
    options?: BaseActionOptions & { delay?: number },
  ): Promise<void>;
  type(selector: string, text: string, delay?: number, options?: BaseActionOptions): Promise<void>;
  click(selector: string, options?: BaseActionOptions): Promise<void>;
  clickButtonByName(buttonName: string, options?: BaseActionOptions): Promise<void>;
  clickFirstChildInTextMatchedContainer(
    containerSelector: string,
    matchingText: string,
    childSelector: string,
    options?: BaseActionOptions,
  ): Promise<void>;
  expectChildTextsInTextMatchedContainer(
    containerSelector: string,
    matchingText: string,
    expectations: ChildTextExpectation[],
    timeout?: number,
  ): Promise<void>;
  clickAndGetDownloadFilename(selector: string, options?: BaseActionOptions): Promise<string>;
  setInputFiles(
    selector: string,
    files: FileUpload | FileUpload[],
    options?: BaseActionOptions,
  ): Promise<void>;
  getSelectedFileNames(selector: string): Promise<string[]>;
  isInputValid(selector: string): Promise<boolean>;
  getText(selector: string, options?: BaseActionOptions): Promise<string>;
  getInputValue(selector: string, options?: BaseActionOptions): Promise<string>;
  selectDropdownByValue(
    selector: string,
    value: string,
    options?: BaseActionOptions,
  ): Promise<string[]>;
  selectDropdownByLabel(
    selector: string,
    label: string,
    options?: BaseActionOptions,
  ): Promise<string[]>;
  selectDropdownByLabels(
    selector: string,
    labels: string[],
    options?: BaseActionOptions,
  ): Promise<string[]>;
  check(selector: string, options?: BaseActionOptions): Promise<void>;
  uncheck(selector: string, options?: BaseActionOptions): Promise<void>;
  hover(selector: string, options?: BaseActionOptions): Promise<void>;

  expectToBeVisible(selector: string, timeout?: number): Promise<void>;
  expectToBeHidden(selector: string, timeout?: number): Promise<void>;
  expectToHaveText(
    selector: string,
    expectedText: string | RegExp,
    timeout?: number,
  ): Promise<void>;
  expectToHaveValue(
    selector: string,
    expectedValue: string | RegExp,
    timeout?: number,
  ): Promise<void>;
  expectToHaveValues(selector: string, expectedValues: string[], timeout?: number): Promise<void>;
  expectToBeChecked(selector: string, timeout?: number): Promise<void>;
  expectToHaveJSProperty(
    selector: string,
    propertyName: string,
    expectedValue: unknown,
    timeout?: number,
  ): Promise<void>;
  expectToHaveAttribute(
    selector: string,
    attributeName: string,
    expectedValue: string | RegExp,
    timeout?: number,
  ): Promise<void>;
  expectToContainText(
    selector: string,
    expectedSubstring: string | RegExp,
    timeout?: number,
  ): Promise<void>;
  scrollToElement(selector: string): Promise<void>;
  scrollToTop(): Promise<void>;
  getVerticalScrollPosition(): Promise<number>;
  waitForPageLoad(): Promise<void>;
  waitForPageScrollToTop(): Promise<void>;
  clickAndAcceptDialogIfPresent(selector: string): Promise<void>;
  waitForElementState(
    selector: string,
    state: 'attached' | 'detached' | 'visible' | 'hidden',
    timeout?: number,
  ): Promise<void>;
  waitForPageNetworkIdle(): Promise<void>;
}

import type { Page } from '@playwright/test';
import { CheckoutPage } from '../pages/CheckoutPage';
import { PracticeFormsPage } from '../pages/PracticeFormsPage';
import { FileHandlingPage } from '../pages/FileHandlingPage';
import { IframeSandboxPage } from '../pages/IframeSandboxPage';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { SignUpPage } from '../pages/SignUpPage';
import { WindowsDemoPage } from '../pages/WindowsDemoPage';
import type { PageHolder } from '../support/page-holder';
import type { TestDataFixtures } from '../testData/test-data-fixtures';

export class PageManager {
  private readonly holder: PageHolder;
  private _loginPage?: LoginPage;
  private _inventoryPage?: InventoryPage;
  private _checkoutPage?: CheckoutPage;
  private _iframeSandboxPage?: IframeSandboxPage;
  private _windowsDemoPage?: WindowsDemoPage;
  private _practiceFormsPage?: PracticeFormsPage;
  private _fileHandlingPage?: FileHandlingPage;
  private _signUpPage?: SignUpPage;

  constructor(
    initialPage: Page,
    private readonly testData: TestDataFixtures,
  ) {
    this.holder = { current: initialPage };
  }

  get page(): Page {
    return this.holder.current;
  }

  // --- Page Object Getters ---

  get loginPage(): LoginPage {
    if (!this._loginPage) {
      this._loginPage = new LoginPage(this.holder);
    }
    return this._loginPage;
  }

  get inventoryPage(): InventoryPage {
    if (!this._inventoryPage) {
      this._inventoryPage = new InventoryPage(this.holder);
    }
    return this._inventoryPage;
  }

  get checkoutPage(): CheckoutPage {
    if (!this._checkoutPage) {
      this._checkoutPage = new CheckoutPage(this.holder);
    }
    return this._checkoutPage;
  }

  get iframeSandboxPage(): IframeSandboxPage {
    if (!this._iframeSandboxPage) {
      this._iframeSandboxPage = new IframeSandboxPage(this.holder);
    }
    return this._iframeSandboxPage;
  }

  get windowsDemoPage(): WindowsDemoPage {
    if (!this._windowsDemoPage) {
      this._windowsDemoPage = new WindowsDemoPage(this.holder);
    }
    return this._windowsDemoPage;
  }

  get practiceFormsPage(): PracticeFormsPage {
    if (!this._practiceFormsPage) {
      this._practiceFormsPage = new PracticeFormsPage(this.holder, this.testData.practiceForms);
    }
    return this._practiceFormsPage;
  }

  get fileHandlingPage(): FileHandlingPage {
    if (!this._fileHandlingPage) {
      this._fileHandlingPage = new FileHandlingPage(this.holder, this.testData.fileHandling);
    }
    return this._fileHandlingPage;
  }

  get signUpPage(): SignUpPage {
    if (!this._signUpPage) {
      this._signUpPage = new SignUpPage(this.holder);
    }
    return this._signUpPage;
  }
}

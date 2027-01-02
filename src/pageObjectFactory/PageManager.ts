import type { Page } from '@playwright/test';
import { PracticeFormsPage } from '../pages/PracticeFormsPage';
import { AuthPage } from '../pages/AuthPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ContactUsPage } from '../pages/ContactUsPage';
import { FileHandlingPage } from '../pages/FileHandlingPage';
import { HomePage } from '../pages/HomePage';
import { IframeSandboxPage } from '../pages/IframeSandboxPage';
import { ProductsPage } from '../pages/ProductsPage';
import { SignUpPage } from '../pages/SignUpPage';
import { WindowsDemoPage } from '../pages/WindowsDemoPage';
import type { PageHolder } from '../support/page-holder';
import type { TestDataFixtures } from '../testData/test-data-fixtures';

export class PageManager {
  private readonly holder: PageHolder;
  private _authPage?: AuthPage;
  private _cartPage?: CartPage;
  private _checkoutPage?: CheckoutPage;
  private _contactUsPage?: ContactUsPage;
  private _homePage?: HomePage;
  private _productsPage?: ProductsPage;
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

  get authPage(): AuthPage {
    if (!this._authPage) {
      this._authPage = new AuthPage(this.holder);
    }
    return this._authPage;
  }

  get cartPage(): CartPage {
    if (!this._cartPage) {
      this._cartPage = new CartPage(this.holder);
    }
    return this._cartPage;
  }

  get checkoutPage(): CheckoutPage {
    if (!this._checkoutPage) {
      this._checkoutPage = new CheckoutPage(this.holder);
    }
    return this._checkoutPage;
  }

  get contactUsPage(): ContactUsPage {
    if (!this._contactUsPage) {
      this._contactUsPage = new ContactUsPage(this.holder);
    }
    return this._contactUsPage;
  }

  get homePage(): HomePage {
    if (!this._homePage) {
      this._homePage = new HomePage(this.holder);
    }
    return this._homePage;
  }

  get productsPage(): ProductsPage {
    if (!this._productsPage) {
      this._productsPage = new ProductsPage(this.holder);
    }
    return this._productsPage;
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

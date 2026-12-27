import type { Page } from '@playwright/test';
import { PracticeFormsPage } from '../pages/PracticeFormsPage';
import { AutomationExerciseAuthPage } from '../pages/AutomationExerciseAuthPage';
import { AutomationExerciseCartPage } from '../pages/AutomationExerciseCartPage';
import { AutomationExerciseCheckoutPage } from '../pages/AutomationExerciseCheckoutPage';
import { AutomationExerciseProductsPage } from '../pages/AutomationExerciseProductsPage';
import { FileHandlingPage } from '../pages/FileHandlingPage';
import { IframeSandboxPage } from '../pages/IframeSandboxPage';
import { SignUpPage } from '../pages/SignUpPage';
import { WindowsDemoPage } from '../pages/WindowsDemoPage';
import type { PageHolder } from '../support/page-holder';
import type { TestDataFixtures } from '../testData/test-data-fixtures';

export class PageManager {
  private readonly holder: PageHolder;
  private _automationExerciseAuthPage?: AutomationExerciseAuthPage;
  private _automationExerciseCartPage?: AutomationExerciseCartPage;
  private _automationExerciseCheckoutPage?: AutomationExerciseCheckoutPage;
  private _automationExerciseProductsPage?: AutomationExerciseProductsPage;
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

  get automationExerciseAuthPage(): AutomationExerciseAuthPage {
    if (!this._automationExerciseAuthPage) {
      this._automationExerciseAuthPage = new AutomationExerciseAuthPage(this.holder);
    }
    return this._automationExerciseAuthPage;
  }

  get automationExerciseCartPage(): AutomationExerciseCartPage {
    if (!this._automationExerciseCartPage) {
      this._automationExerciseCartPage = new AutomationExerciseCartPage(this.holder);
    }
    return this._automationExerciseCartPage;
  }

  get automationExerciseCheckoutPage(): AutomationExerciseCheckoutPage {
    if (!this._automationExerciseCheckoutPage) {
      this._automationExerciseCheckoutPage = new AutomationExerciseCheckoutPage(this.holder);
    }
    return this._automationExerciseCheckoutPage;
  }

  get automationExerciseProductsPage(): AutomationExerciseProductsPage {
    if (!this._automationExerciseProductsPage) {
      this._automationExerciseProductsPage = new AutomationExerciseProductsPage(this.holder);
    }
    return this._automationExerciseProductsPage;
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

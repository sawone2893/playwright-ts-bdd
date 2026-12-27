import { BasePage } from '../base/BasePage';
import { config } from '../support/config';
import type { PageHolder } from '../support/page-holder';

export class AutomationExerciseAuthPage extends BasePage {
  private readonly loginEmailInput = "[data-qa='login-email']";
  private readonly loginPasswordInput = "[data-qa='login-password']";
  private readonly loginButton = "[data-qa='login-button']";
  private readonly signupNameInput = "[data-qa='signup-name']";
  private readonly signupEmailInput = "[data-qa='signup-email']";
  private readonly signupButton = "[data-qa='signup-button']";

  constructor(holder: PageHolder) {
    super(holder);
  }

  async openLoginPage(): Promise<void> {
    await this.goto(new URL('/login', config.signupBaseUrl).toString());
  }

  async login(email: string, password: string): Promise<void> {
    await this.write(this.loginEmailInput, email);
    await this.write(this.loginPasswordInput, password);
    await this.click(this.loginButton);
  }

  async logout(): Promise<void> {
    await this.click("a[href='/logout']");
  }

  async deleteAccount(): Promise<void> {
    await this.click("a[href='/delete_account']");
  }

  async verifyLoginFormVisible(): Promise<void> {
    await this.expectToBeVisible(this.loginEmailInput);
    await this.expectToBeVisible(this.loginPasswordInput);
    await this.expectToBeVisible(this.loginButton);
  }

  async verifySignupFormVisible(): Promise<void> {
    await this.expectToBeVisible(this.signupNameInput);
    await this.expectToBeVisible(this.signupEmailInput);
    await this.expectToBeVisible(this.signupButton);
  }

  async verifyLoginError(expectedMessage: string): Promise<void> {
    await this.expectToContainText('body', expectedMessage);
  }

  async verifyLoggedInAs(name: string): Promise<void> {
    await this.expectToContainText('header', `Logged in as ${name}`);
    await this.expectToBeVisible("a[href='/logout']");
  }

  async verifyAccountDeleted(): Promise<void> {
    await this.expectToContainText('body', 'Account Deleted!');
  }
}

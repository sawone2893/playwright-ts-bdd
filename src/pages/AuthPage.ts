import { BasePage } from '../base/BasePage';
import { config } from '../support/config';
import type { PageHolder } from '../support/page-holder';

export class AuthPage extends BasePage {
  private readonly loginEmailInput = "[data-qa='login-email']";
  private readonly loginPasswordInput = "[data-qa='login-password']";
  private readonly loginButton = "[data-qa='login-button']";
  private readonly logoutLink = "a[href='/logout']";
  private readonly deleteAccountLink = "a[href='/delete_account']";
  private readonly body = 'body';
  private readonly header = 'header';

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
    await this.click(this.logoutLink);
  }

  async deleteAccount(): Promise<void> {
    await this.click(this.deleteAccountLink);
  }

  async verifyLoginFormVisible(): Promise<void> {
    await this.expectToBeVisible(this.loginEmailInput);
    await this.expectToBeVisible(this.loginPasswordInput);
    await this.expectToBeVisible(this.loginButton);
  }

  async verifyLoginError(expectedMessage: string): Promise<void> {
    await this.expectToContainText(this.body, expectedMessage);
  }

  async verifyLoggedInAs(name: string): Promise<void> {
    await this.expectToContainText(this.header, `Logged in as ${name}`);
    await this.expectToBeVisible(this.logoutLink);
  }

  async verifyAccountDeleted(): Promise<void> {
    await this.expectToContainText(this.body, 'Account Deleted!');
  }
}

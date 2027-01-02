import { BasePage } from '../base/BasePage';
import { config } from '../support/config';
import type { PageHolder } from '../support/page-holder';

export interface ContactUsDetails {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export class ContactUsPage extends BasePage {
  private readonly getInTouchHeading = '#contact-page h2:has-text("Get In Touch")';
  private readonly nameInput = '#contact-page input[name="name"]';
  private readonly emailInput = '#contact-page input[name="email"]';
  private readonly subjectInput = '#contact-page input[name="subject"]';
  private readonly messageInput = '#message';
  private readonly uploadInput = '#contact-page input[name="upload_file"]';
  private readonly submitButton = '#contact-page input[name="submit"]';
  private readonly successMessage = '#contact-page .status.alert-success';
  private readonly returnHomeLink = '#contact-page a.btn-success[href="/"]';

  constructor(holder: PageHolder) {
    super(holder);
  }

  async openContactUs(): Promise<void> {
    await this.goto(new URL('/contact_us', config.signupBaseUrl).toString());
  }

  async verifyContactFormVisible(): Promise<void> {
    await this.expectToHaveText(this.getInTouchHeading, 'Get In Touch');
    await this.expectToBeVisible(this.nameInput);
    await this.expectToBeVisible(this.emailInput);
    await this.expectToBeVisible(this.subjectInput);
    await this.expectToBeVisible(this.messageInput);
    await this.expectToBeVisible(this.uploadInput);
  }

  async submitContactForm(details: ContactUsDetails): Promise<void> {
    await this.waitForPageLoad();
    await this.write(this.nameInput, details.name);
    await this.write(this.emailInput, details.email);
    await this.write(this.subjectInput, details.subject);
    await this.write(this.messageInput, details.message);
    await this.setInputFiles(this.uploadInput, {
      name: 'contact-test.txt',
      mimeType: 'text/plain',
      buffer: new TextEncoder().encode('Automation Exercise contact form test attachment.'),
    });
    await this.clickAndAcceptDialogIfPresent(this.submitButton);
  }

  async verifySubmissionSuccess(): Promise<void> {
    await this.expectToContainText(
      this.successMessage,
      'Success! Your details have been submitted successfully.',
    );
  }

  async returnToHomePage(): Promise<void> {
    await this.click(this.returnHomeLink);
  }
}

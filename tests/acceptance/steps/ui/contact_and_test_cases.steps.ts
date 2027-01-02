import { Then, When } from '@cucumber/cucumber';
import { randomUUID } from 'node:crypto';
import type { CustomWorld } from '../../../../src/support/custom-world';

When('the visitor opens the Contact Us page', async function (this: CustomWorld) {
  await this.pageManager!.homePage.openContactUsPage();
});

Then('the Contact Us form should be displayed', async function (this: CustomWorld) {
  await this.pageManager!.contactUsPage.verifyContactFormVisible();
});

When(
  'the visitor submits a valid Contact Us form with an attachment',
  async function (this: CustomWorld) {
    await this.pageManager!.contactUsPage.submitContactForm({
      name: 'BDD Automation',
      email: `contact-${randomUUID()}@example.com`,
      subject: 'Automation Exercise contact form test',
      message: 'Automated validation of the Contact Us form.',
    });
  },
);

Then('the Contact Us success confirmation should be displayed', async function (this: CustomWorld) {
  await this.pageManager!.contactUsPage.verifySubmissionSuccess();
});

When('the visitor returns to the home page from Contact Us', async function (this: CustomWorld) {
  await this.pageManager!.contactUsPage.returnToHomePage();
});

Then(
  'the Automation Exercise home page should display its introduction',
  async function (this: CustomWorld) {
    await this.pageManager!.homePage.verifyHeroContent();
  },
);

When('the visitor opens the published Test Cases page', async function (this: CustomWorld) {
  await this.pageManager!.homePage.openTestCasesPage();
});

Then('the published Test Cases page should be displayed', async function (this: CustomWorld) {
  await this.pageManager!.homePage.verifyTestCasesPage();
});

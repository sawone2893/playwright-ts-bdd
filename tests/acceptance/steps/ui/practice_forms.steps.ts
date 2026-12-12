import { Given, Then, When } from '@cucumber/cucumber';
import type { CustomWorld } from '../../../../src/support/custom-world';

Given('the user opens the practice forms page', async function (this: CustomWorld) {
  await this.pageManager!.practiceFormsPage.navigate();
});

When(
  'the user completes the form with valid text, choices, and dates',
  async function (this: CustomWorld) {
    await this.pageManager!.practiceFormsPage.completeFormWithValidValues();
  },
);

Then(
  'all form values and the submitted date range should be retained',
  async function (this: CustomWorld) {
    await this.pageManager!.practiceFormsPage.verifyValidFormValues();
  },
);

Then(
  'the empty name field should fail required-field validation',
  async function (this: CustomWorld) {
    await this.pageManager!.practiceFormsPage.verifyNameRequiredWhenEmpty();
  },
);

When(
  'the user submits a date range ending before its start date',
  async function (this: CustomWorld) {
    await this.pageManager!.practiceFormsPage.submitReversedDateRange();
  },
);

Then('the site should reject the reversed date range', async function (this: CustomWorld) {
  await this.pageManager!.practiceFormsPage.verifyDateRangeRejected();
});

When('the user enters a name longer than the supported limit', async function (this: CustomWorld) {
  await this.pageManager!.practiceFormsPage.enterOverlongName();
});

Then(
  'the name and phone fields should enforce their maximum lengths',
  async function (this: CustomWorld) {
    await this.pageManager!.practiceFormsPage.verifyNameAndPhoneLengthLimits();
  },
);

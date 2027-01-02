import { Given, Then, When } from '@cucumber/cucumber';
import { randomUUID } from 'node:crypto';
import type { CustomWorld } from '../../../../src/support/custom-world';

Given('the visitor opens the Automation Exercise home page', async function (this: CustomWorld) {
  await this.pageManager!.homePage.openHomePage();
});

When(
  'the visitor subscribes from the home page with a unique email address',
  async function (this: CustomWorld) {
    await this.pageManager!.homePage.subscribe(`home-${randomUUID()}@example.com`);
  },
);

Then(
  'the home page subscription success confirmation should be displayed',
  async function (this: CustomWorld) {
    await this.pageManager!.homePage.verifySubscriptionSuccess();
  },
);

When(
  'the visitor scrolls down to the home page subscription footer',
  async function (this: CustomWorld) {
    await this.pageManager!.homePage.scrollToSubscription();
  },
);

Then('the home page subscription section should be displayed', async function (this: CustomWorld) {
  await this.pageManager!.homePage.verifySubscriptionVisible();
});

When('the visitor clicks the scroll-up arrow', async function (this: CustomWorld) {
  await this.pageManager!.homePage.scrollUpUsingArrow();
});

When(
  'the visitor scrolls back to the top without using the arrow',
  async function (this: CustomWorld) {
    await this.pageManager!.homePage.scrollToTop();
  },
);

Then('the home page should be scrolled to the top', async function (this: CustomWorld) {
  await this.pageManager!.homePage.verifyPageIsScrolledToTop();
});

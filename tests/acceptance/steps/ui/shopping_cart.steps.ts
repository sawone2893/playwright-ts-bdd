import { randomUUID } from 'node:crypto';
import { Then, When } from '@cucumber/cucumber';
import type { CustomWorld } from '../../../../src/support/custom-world';

When(
  'the visitor subscribes from the cart page with a unique email address',
  async function (this: CustomWorld) {
    await this.pageManager!.cartPage.subscribe(`cart-${randomUUID()}@example.com`);
  },
);

Then('the cart page subscription form should be displayed', async function (this: CustomWorld) {
  await this.pageManager!.cartPage.verifySubscriptionVisible();
});

Then(
  'the cart subscription success confirmation should be displayed',
  async function (this: CustomWorld) {
    await this.pageManager!.cartPage.verifySubscriptionSuccess();
  },
);

When(
  'the visitor opens the first product details from the home page',
  async function (this: CustomWorld) {
    await this.pageManager!.homePage.openFirstProductDetails();
  },
);

When(
  'the visitor adds the current product to cart with quantity {string}',
  async function (this: CustomWorld, quantity: string) {
    await this.pageManager!.productsPage.addCurrentProductToCart(quantity);
  },
);

Then(
  'the cart should show {string} with quantity {string}',
  async function (this: CustomWorld, productName: string, quantity: string) {
    await this.pageManager!.cartPage.verifyItemQuantity(productName, quantity);
  },
);

When(
  'the visitor removes {string} from the cart',
  async function (this: CustomWorld, productName: string) {
    await this.pageManager!.cartPage.removeProduct(productName);
  },
);

Then(
  'the cart should not contain {string}',
  async function (this: CustomWorld, productName: string) {
    await this.pageManager!.cartPage.expectToBeHidden(
      `tr[id^="product-"]:has-text("${productName}")`,
    );
  },
);

Then('the cart should contain {string}', async function (this: CustomWorld, productName: string) {
  await this.pageManager!.cartPage.verifyProductInCart(productName);
});

When(
  'the visitor adds product {string} from the search results to the cart',
  async function (this: CustomWorld, productName: string) {
    await this.pageManager!.productsPage.addProductToCart(productName);
  },
);

When(
  'the visitor adds recommended product {string} to the cart',
  async function (this: CustomWorld, productName: string) {
    await this.pageManager!.homePage.openRecommendedItems();
    await this.pageManager!.homePage.addRecommendedProductToCart(productName);
  },
);

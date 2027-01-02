import { randomUUID } from 'node:crypto';
import { Then, When } from '@cucumber/cucumber';
import type { CustomWorld } from '../../../../src/support/custom-world';

Then(
  'the All Products page and product list should be displayed',
  async function (this: CustomWorld) {
    await this.pageManager!.productsPage.verifyAllProductsPage();
  },
);

When('the visitor opens the first product details', async function (this: CustomWorld) {
  await this.pageManager!.productsPage.openFirstProductDetails();
});

Then(
  'the first product details should include its name, category, price, availability, condition, and brand',
  async function (this: CustomWorld) {
    await this.pageManager!.productsPage.verifyFirstProductDetails();
  },
);

When(
  'the visitor searches for product {string}',
  async function (this: CustomWorld, productName: string) {
    await this.pageManager!.productsPage.searchForProduct(productName);
  },
);

Then(
  'the searched products should include {string}',
  async function (this: CustomWorld, productName: string) {
    await this.pageManager!.productsPage.verifySearchResults(productName);
  },
);

When('the visitor opens the Women Dress category', async function (this: CustomWorld) {
  await this.pageManager!.productsPage.openWomenDressCategory();
});

When('the visitor opens the Men Tshirts category', async function (this: CustomWorld) {
  await this.pageManager!.productsPage.openMenTshirtsCategory();
});

Then(
  'the category page should show {string}',
  async function (this: CustomWorld, categoryDescription: string) {
    await this.pageManager!.productsPage.verifyCategoryProducts(categoryDescription);
  },
);

When('the visitor opens brand {string}', async function (this: CustomWorld, brandName: string) {
  await this.pageManager!.productsPage.openBrandProducts(brandName);
});

Then(
  'the brand page should show products for {string}',
  async function (this: CustomWorld, brandName: string) {
    await this.pageManager!.productsPage.verifyBrandProducts(brandName);
  },
);

Then('the product review form should be displayed', async function (this: CustomWorld) {
  await this.pageManager!.productsPage.verifyReviewFormVisible();
});

When('the visitor submits a valid product review', async function (this: CustomWorld) {
  await this.pageManager!.productsPage.submitProductReview(
    'BDD Automation',
    `review-${randomUUID()}@example.com`,
    `Automation review ${randomUUID()}`,
  );
});

Then(
  'the product review success confirmation should be displayed',
  async function (this: CustomWorld) {
    await this.pageManager!.productsPage.verifyReviewSubmissionSuccess();
  },
);

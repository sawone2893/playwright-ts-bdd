import { BasePage } from '../base/BasePage';
import { config } from '../support/config';
import type { PageHolder } from '../support/page-holder';

export class ProductsPage extends BasePage {
  private readonly productContainer = '.product-image-wrapper';
  private readonly addToCartButton = '.add-to-cart';
  private readonly continueShoppingButton = "button:has-text('Continue Shopping')";
  private readonly allProductsHeading = 'h2.title';
  private readonly searchInput = '#search_product';
  private readonly searchButton = '#submit_search';
  private readonly productInformation = '.product-information';
  private readonly reviewNameInput = '#name';
  private readonly reviewEmailInput = '#email';
  private readonly reviewTextInput = '#review';
  private readonly reviewSubmitButton = '#button-review';
  private readonly reviewSuccessMessage = '#review-section .alert-success';

  constructor(holder: PageHolder) {
    super(holder);
  }

  async openProductsPage(): Promise<void> {
    await this.goto(new URL('/products', config.signupBaseUrl).toString());
  }

  async addProductToCart(productName: string): Promise<void> {
    await this.clickFirstChildInTextMatchedContainer(
      this.productContainer,
      productName,
      this.addToCartButton,
    );
    await this.click(this.continueShoppingButton);
  }

  async verifyAllProductsPage(): Promise<void> {
    await this.expectToContainText(this.allProductsHeading, 'All Products');
    await this.expectToBeVisible('a[href="/product_details/1"]');
  }

  async openFirstProductDetails(): Promise<void> {
    await this.click('a[href="/product_details/1"]');
  }

  async addCurrentProductToCart(quantity?: string): Promise<void> {
    if (quantity !== undefined) {
      await this.write('#quantity', quantity);
    }
    await this.click('.product-information button.cart');
    await this.click("div.modal-content a[href='/view_cart']");
  }

  async verifyFirstProductDetails(): Promise<void> {
    for (const detail of [
      'Blue Top',
      'Category:',
      'Rs. 500',
      'Availability:',
      'Condition:',
      'Brand:',
    ]) {
      await this.expectToContainText(this.productInformation, detail);
    }
  }

  async searchForProduct(productName: string): Promise<void> {
    await this.write(this.searchInput, productName);
    await this.click(this.searchButton);
  }

  async verifySearchResults(productName: string): Promise<void> {
    await this.expectToContainText(this.allProductsHeading, 'Searched Products');
    await this.expectToContainText('.features_items', productName);
  }

  async openWomenDressCategory(): Promise<void> {
    await this.click('#accordian a[href="#Women"]');
    await this.click('#accordian a[href="/category_products/1"]');
  }

  async openMenTshirtsCategory(): Promise<void> {
    await this.click('#accordian a[href="#Men"]');
    await this.click('#accordian a[href="/category_products/3"]');
  }

  async verifyCategoryProducts(categoryDescription: string): Promise<void> {
    const heading = (await this.getText('h2.title')).replace(/\s+/g, ' ').toLowerCase();
    const expectedHeading = categoryDescription.replace(/\s+/g, ' ').toLowerCase();
    if (!heading.includes(expectedHeading)) {
      throw new Error(
        `Expected category heading to contain "${categoryDescription}", received "${heading}".`,
      );
    }
    await this.expectToBeVisible('.features_items');
  }

  async openBrandProducts(brandName: string): Promise<void> {
    await this.click(`.brands_products a[href="/brand_products/${brandName}"]`);
  }

  async verifyBrandProducts(brandName: string): Promise<void> {
    await this.expectToContainText('h2.title', `Brand - ${brandName} Products`);
    await this.expectToBeVisible('.features_items');
  }

  async verifyReviewFormVisible(): Promise<void> {
    await this.expectToBeVisible(this.reviewNameInput);
    await this.expectToBeVisible(this.reviewEmailInput);
    await this.expectToBeVisible(this.reviewTextInput);
  }

  async submitProductReview(name: string, email: string, review: string): Promise<void> {
    await this.write(this.reviewNameInput, name);
    await this.write(this.reviewEmailInput, email);
    await this.write(this.reviewTextInput, review);
    await this.click(this.reviewSubmitButton);
  }

  async verifyReviewSubmissionSuccess(): Promise<void> {
    await this.expectToContainText(this.reviewSuccessMessage, 'Thank you for your review.');
  }

  async openCart(): Promise<void> {
    await this.goto(new URL('/view_cart', config.signupBaseUrl).toString());
  }
}

import { BasePage } from '../base/BasePage';
import { config } from '../support/config';
import type { PageHolder } from '../support/page-holder';

export class AutomationExerciseProductsPage extends BasePage {
  constructor(holder: PageHolder) {
    super(holder);
  }

  async openProductsPage(): Promise<void> {
    await this.goto(new URL('/products', config.signupBaseUrl).toString());
  }

  async addProductToCart(productName: string): Promise<void> {
    const product = this.page
      .locator('.product-image-wrapper')
      .filter({ hasText: productName })
      .first();
    await this.click(product.locator('.add-to-cart').first());
    await this.click("button:has-text('Continue Shopping')");
  }

  async openCart(): Promise<void> {
    await this.goto(new URL('/view_cart', config.signupBaseUrl).toString());
  }
}

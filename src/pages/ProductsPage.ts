import { BasePage } from '../base/BasePage';
import { config } from '../support/config';
import type { PageHolder } from '../support/page-holder';

export class ProductsPage extends BasePage {
  private readonly productContainer = '.product-image-wrapper';
  private readonly addToCartButton = '.add-to-cart';
  private readonly continueShoppingButton = "button:has-text('Continue Shopping')";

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

  async openCart(): Promise<void> {
    await this.goto(new URL('/view_cart', config.signupBaseUrl).toString());
  }
}

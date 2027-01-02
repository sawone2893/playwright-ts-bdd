import { BasePage } from '../base/BasePage';
import type { PageHolder } from '../support/page-holder';

export interface CartItemExpectation {
  productName: string;
  price: string;
  quantity: string;
  total: string;
}

export class CartPage extends BasePage {
  private readonly cartItemRow = 'tr[id^="product-"]';
  private readonly productDescription = '.cart_description h4';
  private readonly cartPrice = '.cart_price';
  private readonly cartQuantity = '.cart_quantity';
  private readonly cartTotal = '.cart_total';
  private readonly checkoutButton = '.check_out';
  private readonly body = 'body';
  private readonly guestCheckoutLink = "a[href='/login']:has-text('Register / Login')";
  private readonly continueShoppingButton = "button:has-text('Continue On Cart')";
  private readonly subscriptionEmailInput = '#susbscribe_email';
  private readonly subscriptionButton = '#subscribe';
  private readonly subscriptionSuccessMessage = '.alert-success';

  constructor(holder: PageHolder) {
    super(holder);
  }

  async verifyItems(items: CartItemExpectation[]): Promise<void> {
    for (const item of items) {
      await this.expectChildTextsInTextMatchedContainer(this.cartItemRow, item.productName, [
        { selector: this.productDescription, expectedText: item.productName },
        { selector: this.cartPrice, expectedText: item.price },
        { selector: this.cartQuantity, expectedText: item.quantity },
        { selector: this.cartTotal, expectedText: item.total },
      ]);
    }
  }

  async proceedToCheckout(): Promise<void> {
    await this.click(this.checkoutButton);
  }

  async chooseRegisterOrLoginAtCheckout(): Promise<void> {
    await this.click(this.guestCheckoutLink);
  }

  async verifyGuestCheckoutPrompt(): Promise<void> {
    await this.expectToContainText(this.body, 'Register / Login account to proceed on checkout.');
    await this.expectToBeVisible(this.guestCheckoutLink);
  }

  async continueShopping(): Promise<void> {
    await this.click(this.continueShoppingButton);
  }

  async verifySubscriptionVisible(): Promise<void> {
    await this.scrollToElement(this.subscriptionEmailInput);
    await this.expectToHaveText('footer h2', 'Subscription');
    await this.expectToBeVisible(this.subscriptionEmailInput);
  }

  async subscribe(email: string): Promise<void> {
    await this.verifySubscriptionVisible();
    await this.write(this.subscriptionEmailInput, email);
    await this.click(this.subscriptionButton);
  }

  async verifySubscriptionSuccess(): Promise<void> {
    await this.expectToContainText(
      this.subscriptionSuccessMessage,
      'You have been successfully subscribed!',
    );
  }

  async removeProduct(productName: string): Promise<void> {
    await this.clickFirstChildInTextMatchedContainer(
      this.cartItemRow,
      productName,
      '.cart_delete a',
    );
    await this.expectToBeHidden(`${this.cartItemRow}:has-text("${productName}")`);
  }

  async verifyItemQuantity(productName: string, quantity: string): Promise<void> {
    await this.expectChildTextsInTextMatchedContainer(this.cartItemRow, productName, [
      { selector: this.cartQuantity, expectedText: quantity },
    ]);
  }

  async verifyProductInCart(productName: string): Promise<void> {
    await this.expectToContainText(`${this.cartItemRow}:has-text("${productName}")`, productName);
  }
}

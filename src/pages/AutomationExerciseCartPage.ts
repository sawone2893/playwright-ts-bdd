import { BasePage } from '../base/BasePage';
import type { PageHolder } from '../support/page-holder';

export interface CartItemExpectation {
  productName: string;
  price: string;
  quantity: string;
  total: string;
}

export class AutomationExerciseCartPage extends BasePage {
  constructor(holder: PageHolder) {
    super(holder);
  }

  async verifyItems(items: CartItemExpectation[]): Promise<void> {
    for (const item of items) {
      const row = this.page.locator('tr[id^="product-"]').filter({ hasText: item.productName });
      await this.expectToBeVisible(row);
      await this.expectToHaveText(row.locator('.cart_description h4'), item.productName);
      await this.expectToHaveText(row.locator('.cart_price'), item.price);
      await this.expectToHaveText(row.locator('.cart_quantity'), item.quantity);
      await this.expectToHaveText(row.locator('.cart_total'), item.total);
    }
  }

  async proceedToCheckout(): Promise<void> {
    await this.click('.check_out');
  }

  async verifyGuestCheckoutPrompt(): Promise<void> {
    await this.expectToContainText('body', 'Register / Login account to proceed on checkout.');
    await this.expectToBeVisible("a[href='/login']:has-text('Register / Login')");
  }

  async continueShopping(): Promise<void> {
    await this.click("button:has-text('Continue On Cart')");
  }
}

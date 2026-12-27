import { BasePage } from '../base/BasePage';
import type { PageHolder } from '../support/page-holder';

export interface PaymentDetails {
  nameOnCard: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
}

export class AutomationExerciseCheckoutPage extends BasePage {
  constructor(holder: PageHolder) {
    super(holder);
  }

  async verifyDeliveryAndInvoiceAddresses(): Promise<void> {
    for (const selector of ['#address_delivery', '#address_invoice']) {
      await this.expectToContainText(selector, 'BDD Automation');
      await this.expectToContainText(selector, '123 Test Street');
      await this.expectToContainText(selector, 'Los Angeles');
    }
  }

  async placeOrder(): Promise<void> {
    await this.click("a[href='/payment']");
  }

  async fillPaymentDetails(details: PaymentDetails): Promise<void> {
    await this.write("[data-qa='name-on-card']", details.nameOnCard);
    await this.write("[data-qa='card-number']", details.cardNumber);
    await this.write("[data-qa='cvc']", details.cvc);
    await this.write("[data-qa='expiry-month']", details.expiryMonth);
    await this.write("[data-qa='expiry-year']", details.expiryYear);
  }

  async submitPayment(): Promise<void> {
    await this.click("[data-qa='pay-button']");
  }

  async verifyOrderConfirmation(): Promise<void> {
    await this.expectToContainText('body', 'Your order has been confirmed!');
  }
}

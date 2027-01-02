import { BasePage } from '../base/BasePage';
import type { PageHolder } from '../support/page-holder';

export interface PaymentDetails {
  nameOnCard: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
}

export class CheckoutPage extends BasePage {
  private readonly addressSections = ['#address_delivery', '#address_invoice'];
  private readonly paymentLink = "a[href='/payment']";
  private readonly nameOnCardInput = "[data-qa='name-on-card']";
  private readonly cardNumberInput = "[data-qa='card-number']";
  private readonly cvcInput = "[data-qa='cvc']";
  private readonly expiryMonthInput = "[data-qa='expiry-month']";
  private readonly expiryYearInput = "[data-qa='expiry-year']";
  private readonly payButton = "[data-qa='pay-button']";
  private readonly body = 'body';

  constructor(holder: PageHolder) {
    super(holder);
  }

  async verifyDeliveryAndInvoiceAddresses(): Promise<void> {
    for (const selector of this.addressSections) {
      await this.expectToContainText(selector, 'BDD Automation');
      await this.expectToContainText(selector, '123 Test Street');
      await this.expectToContainText(selector, 'Los Angeles');
    }
  }

  async placeOrder(): Promise<void> {
    await this.click(this.paymentLink);
  }

  async fillPaymentDetails(details: PaymentDetails): Promise<void> {
    await this.write(this.nameOnCardInput, details.nameOnCard);
    await this.write(this.cardNumberInput, details.cardNumber);
    await this.write(this.cvcInput, details.cvc);
    await this.write(this.expiryMonthInput, details.expiryMonth);
    await this.write(this.expiryYearInput, details.expiryYear);
  }

  async submitPayment(): Promise<void> {
    await this.click(this.payButton);
  }

  async verifyOrderConfirmation(): Promise<void> {
    await this.expectToContainText(this.body, 'Congratulations! Your order has been confirmed!');
  }

  async downloadInvoice(): Promise<void> {
    const fileName = await this.clickAndGetDownloadFilename("a:has-text('Download Invoice')");
    if (!fileName.toLowerCase().includes('invoice')) {
      throw new Error(`Expected an invoice download, received "${fileName}".`);
    }
  }
}

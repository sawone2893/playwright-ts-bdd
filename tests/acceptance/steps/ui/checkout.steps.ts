import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import type { CartItemExpectation } from '../../../../src/pages/AutomationExerciseCartPage';
import type { PaymentDetails } from '../../../../src/pages/AutomationExerciseCheckoutPage';
import type { CustomWorld } from '../../../../src/support/custom-world';

Given('the user opens the Automation Exercise products page', async function (this: CustomWorld) {
  await this.pageManager!.automationExerciseProductsPage.openProductsPage();
});

When(
  'the user adds these products to the cart:',
  async function (this: CustomWorld, dataTable: DataTable) {
    const products = dataTable.hashes();
    for (const product of products) {
      await this.pageManager!.automationExerciseProductsPage.addProductToCart(product.productName);
    }
  },
);

When('the user opens the Automation Exercise cart', async function (this: CustomWorld) {
  await this.pageManager!.automationExerciseProductsPage.openCart();
});

When('the user proceeds to checkout', async function (this: CustomWorld) {
  await this.pageManager!.automationExerciseCartPage.proceedToCheckout();
});

When('the guest continues shopping', async function (this: CustomWorld) {
  await this.pageManager!.automationExerciseCartPage.continueShopping();
});

When('the user proceeds to payment', async function (this: CustomWorld) {
  await this.pageManager!.automationExerciseCheckoutPage.placeOrder();
});

When('the user enters payment details:', async function (this: CustomWorld, dataTable: DataTable) {
  const rawData = dataTable.rowsHash();
  const paymentDetails: PaymentDetails = {
    nameOnCard: rawData.nameOnCard ?? '',
    cardNumber: rawData.cardNumber ?? '',
    cvc: rawData.cvc ?? '',
    expiryMonth: rawData.expiryMonth ?? '',
    expiryYear: rawData.expiryYear ?? '',
  };
  await this.pageManager!.automationExerciseCheckoutPage.fillPaymentDetails(paymentDetails);
});

When('the user submits the payment', async function (this: CustomWorld) {
  await this.pageManager!.automationExerciseCheckoutPage.submitPayment();
});

Then(
  'the cart should show these item details:',
  async function (this: CustomWorld, dataTable: DataTable) {
    const items: CartItemExpectation[] = dataTable.hashes().map((item) => ({
      productName: item.productName,
      price: item.price,
      quantity: item.quantity,
      total: item.total,
    }));
    await this.pageManager!.automationExerciseCartPage.verifyItems(items);
  },
);

Then(
  'the checkout page should prompt the guest to register or log in',
  async function (this: CustomWorld) {
    await this.pageManager!.automationExerciseCartPage.verifyGuestCheckoutPrompt();
  },
);

Then('the delivery and invoice addresses should be displayed', async function (this: CustomWorld) {
  await this.pageManager!.automationExerciseCheckoutPage.verifyDeliveryAndInvoiceAddresses();
});

Then('the order confirmation should be displayed', async function (this: CustomWorld) {
  await this.pageManager!.automationExerciseCheckoutPage.verifyOrderConfirmation();
});

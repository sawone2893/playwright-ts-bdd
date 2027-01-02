import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import type { CartItemExpectation } from '../../../../src/pages/CartPage';
import type { PaymentDetails } from '../../../../src/pages/CheckoutPage';
import type { CustomWorld } from '../../../../src/support/custom-world';

Given('the user opens the Automation Exercise products page', async function (this: CustomWorld) {
  await this.pageManager!.productsPage.openProductsPage();
});

When(
  'the user adds these products to the cart:',
  async function (this: CustomWorld, dataTable: DataTable) {
    const products = dataTable.hashes();
    for (const product of products) {
      await this.pageManager!.productsPage.addProductToCart(product.productName);
    }
  },
);

When('the user opens the Automation Exercise cart', async function (this: CustomWorld) {
  await this.pageManager!.productsPage.openCart();
});

When('the user proceeds to checkout', async function (this: CustomWorld) {
  await this.pageManager!.cartPage.proceedToCheckout();
});

When('the guest chooses to register or log in at checkout', async function (this: CustomWorld) {
  await this.pageManager!.cartPage.chooseRegisterOrLoginAtCheckout();
});

When('the guest continues shopping', async function (this: CustomWorld) {
  await this.pageManager!.cartPage.continueShopping();
});

When('the user proceeds to payment', async function (this: CustomWorld) {
  await this.pageManager!.checkoutPage.placeOrder();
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
  await this.pageManager!.checkoutPage.fillPaymentDetails(paymentDetails);
});

When('the user submits the payment', async function (this: CustomWorld) {
  await this.pageManager!.checkoutPage.submitPayment();
});

When('the user downloads the order invoice', async function (this: CustomWorld) {
  await this.pageManager!.checkoutPage.downloadInvoice();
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
    await this.pageManager!.cartPage.verifyItems(items);
  },
);

Then(
  'the checkout page should prompt the guest to register or log in',
  async function (this: CustomWorld) {
    await this.pageManager!.cartPage.verifyGuestCheckoutPrompt();
  },
);

Then('the delivery and invoice addresses should be displayed', async function (this: CustomWorld) {
  await this.pageManager!.checkoutPage.verifyDeliveryAndInvoiceAddresses();
});

Then('the order confirmation should be displayed', async function (this: CustomWorld) {
  await this.pageManager!.checkoutPage.verifyOrderConfirmation();
});

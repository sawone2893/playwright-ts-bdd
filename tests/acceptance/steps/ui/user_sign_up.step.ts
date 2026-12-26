import { type DataTable, Given, Then, When } from '@cucumber/cucumber';
import type {
  AccountDetails,
  AddressDetails,
  SignUpDetails,
} from '../../../../src/pages/SignUpPage';
import type { CustomWorld } from '../../../../src/support/custom-world';

Given('the user clicks on the sign-up link', async function (this: CustomWorld) {
  await this.pageManager!.signUpPage.openSignUpForm();
});

When(
  'the new user fills in the sign-up form with:',
  async function (this: CustomWorld, dataTable: DataTable) {
    const rawData = dataTable.rowsHash();
    const emailParts = (rawData.email ?? 'jane.smith@example.com').split('@');
    const uniqueEmail =
      emailParts.length === 2
        ? `${emailParts[0]}+${Date.now()}@${emailParts[1]}`
        : `jane.smith+${Date.now()}@example.com`;

    const details: SignUpDetails = {
      name: rawData.name ?? '',
      email: uniqueEmail,
    };

    await this.pageManager!.signUpPage.fillSignUpDetails(details);
  },
);

When('user click on the {string} button', async function (this: CustomWorld, _button: string) {
  await this.pageManager!.signUpPage.submitSignUp();
});

Then('the user navigate to the sign-up page', async function (this: CustomWorld) {
  await this.pageManager!.signUpPage.verifyAccountInformationPage();
});

When(
  'the user fills in the account information with:',
  async function (this: CustomWorld, dataTable: DataTable) {
    const rawData = dataTable.rowsHash();
    const details: AccountDetails = {
      title: rawData.title ?? 'Mr.',
      password: rawData.password ?? '',
      dateOfBirth: rawData['Date of Birth'] ?? '1990-01-01',
      newsletter: rawData['Sign up for our newsletter']?.toLowerCase() === 'true',
      specialOffers:
        rawData['Receive special offers from our partners']?.toLowerCase() === 'true',
    };

    await this.pageManager!.signUpPage.fillAccountDetails(details);
  },
);

When(
  'the user fills in the address information with:',
  async function (this: CustomWorld, dataTable: DataTable) {
    const rawData = dataTable.rowsHash();
    const details: AddressDetails = {
      firstName: rawData.firstName ?? '',
      lastName: rawData.lastName ?? '',
      company: rawData.company ?? '',
      address: rawData.address ?? '',
      address2: rawData.address2 ?? '',
      country: rawData.country ?? 'United States',
      state: rawData.state ?? '',
      city: rawData.city ?? '',
      zipCode: rawData.zipCode ?? '',
      mobileNumber: rawData.mobileNumber ?? '',
    };

    await this.pageManager!.signUpPage.fillAddressDetails(details);
  },
);

When('the user clicks on the {string} button', async function (this: CustomWorld, _button: string) {
  await this.pageManager!.signUpPage.createAccount();
});

Then(
  'the user should see confirmation message {string}',
  async function (this: CustomWorld, expectedMessage: string) {
    await this.pageManager!.signUpPage.verifyAccountCreated(expectedMessage);
  },
);
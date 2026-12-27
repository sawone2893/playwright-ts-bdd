import { Given, Then, When } from '@cucumber/cucumber';
import { randomUUID } from 'node:crypto';
import type { CustomWorld } from '../../../../src/support/custom-world';
import type { AccountDetails, AddressDetails } from '../../../../src/pages/SignUpPage';

interface RegisteredAccount {
  name: string;
  email: string;
  password: string;
}

const registeredAccounts = new WeakMap<CustomWorld, RegisteredAccount>();

const getRegisteredAccount = (world: CustomWorld): RegisteredAccount => {
  const account = registeredAccounts.get(world);
  if (!account) {
    throw new Error('No Automation Exercise account has been registered in this scenario.');
  }
  return account;
};

Given('the user opens the Automation Exercise login page', async function (this: CustomWorld) {
  await this.pageManager!.automationExerciseAuthPage.openLoginPage();
});

Given('a new Automation Exercise account is registered', async function (this: CustomWorld) {
  const account: RegisteredAccount = {
    name: `BDD User ${randomUUID().slice(0, 8)}`,
    email: `bdd-${randomUUID()}@example.com`,
    password: 'AutomationPass123!',
  };
  registeredAccounts.set(this, account);

  const signUpPage = this.pageManager!.signUpPage;
  await signUpPage.openSignUpForm();
  await signUpPage.fillSignUpDetails(account);
  await signUpPage.submitSignUp();
  await signUpPage.verifyAccountInformationPage();

  const accountDetails: AccountDetails = {
    title: 'Mr.',
    password: account.password,
    dateOfBirth: '1990-01-01',
    newsletter: false,
    specialOffers: false,
  };
  await signUpPage.fillAccountDetails(accountDetails);

  const addressDetails: AddressDetails = {
    firstName: 'BDD',
    lastName: 'Automation',
    company: 'Test Company',
    address: '123 Test Street',
    address2: '',
    country: 'United States',
    state: 'California',
    city: 'Los Angeles',
    zipCode: '90001',
    mobileNumber: '5551234567',
  };
  await signUpPage.fillAddressDetails(addressDetails);
  await signUpPage.createAccount();
  await signUpPage.verifyAccountCreated(
    'Congratulations! Your new account has been successfully created!',
  );
  await signUpPage.continueToHomePage();
  await this.pageManager!.automationExerciseAuthPage.verifyLoggedInAs(account.name);
});

When('the user logs out of Automation Exercise', async function (this: CustomWorld) {
  await this.pageManager!.automationExerciseAuthPage.logout();
});

When('the user logs in with the registered account', async function (this: CustomWorld) {
  const account = getRegisteredAccount(this);
  await this.pageManager!.automationExerciseAuthPage.login(account.email, account.password);
});

When(
  'the user logs in with email {string} and password {string}',
  async function (this: CustomWorld, email: string, password: string) {
    await this.pageManager!.automationExerciseAuthPage.login(email, password);
  },
);

When(
  'the user tries to sign up again with the registered email',
  async function (this: CustomWorld) {
    const account = getRegisteredAccount(this);
    const signUpPage = this.pageManager!.signUpPage;
    await signUpPage.openSignUpForm();
    await signUpPage.fillSignUpDetails(account);
    await signUpPage.submitSignUp();
  },
);

When('the user deletes the registered account', async function (this: CustomWorld) {
  getRegisteredAccount(this);
  await this.pageManager!.automationExerciseAuthPage.deleteAccount();
});

Then('the Automation Exercise login form should be displayed', async function (this: CustomWorld) {
  await this.pageManager!.automationExerciseAuthPage.verifyLoginFormVisible();
});

Then('the Automation Exercise signup form should be displayed', async function (this: CustomWorld) {
  await this.pageManager!.automationExerciseAuthPage.verifySignupFormVisible();
});

Then(
  'the Automation Exercise login error should contain {string}',
  async function (this: CustomWorld, expectedMessage: string) {
    await this.pageManager!.automationExerciseAuthPage.verifyLoginError(expectedMessage);
  },
);

Then(
  'the Automation Exercise signup error should be displayed',
  async function (this: CustomWorld) {
    await this.pageManager!.signUpPage.verifyDuplicateEmailError();
  },
);

Then('the logged-in account name should be displayed', async function (this: CustomWorld) {
  const account = getRegisteredAccount(this);
  await this.pageManager!.automationExerciseAuthPage.verifyLoggedInAs(account.name);
});

Then(
  'the account deletion confirmation should be displayed',
  async function (this: CustomWorld) {
    await this.pageManager!.automationExerciseAuthPage.verifyAccountDeleted();
    registeredAccounts.delete(this);
  },
);

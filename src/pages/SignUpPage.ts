import { BasePage } from '../base/BasePage';
import { config } from '../support/config';
import type { PageHolder } from '../support/page-holder';

export interface SignUpDetails {
  name: string;
  email: string;
}

export interface AccountDetails {
  title: string;
  password: string;
  dateOfBirth: string;
  newsletter: boolean;
  specialOffers: boolean;
}

export interface AddressDetails {
  firstName: string;
  lastName: string;
  company: string;
  address: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  zipCode: string;
  mobileNumber: string;
}

export class SignUpPage extends BasePage {
  private readonly nameInput = "[data-qa='signup-name']";
  private readonly emailInput = "[data-qa='signup-email']";
  private readonly signUpButton = "[data-qa='signup-button']";
  private readonly birthDaySelect = '#days';
  private readonly birthMonthSelect = '#months';
  private readonly birthYearSelect = '#years';
  private readonly accountPasswordInput = "[data-qa='password']";
  private readonly firstNameInput = "[data-qa='first_name']";
  private readonly lastNameInput = "[data-qa='last_name']";
  private readonly companyInput = "[data-qa='company']";
  private readonly addressInput = "[data-qa='address']";
  private readonly address2Input = "[data-qa='address2']";
  private readonly countrySelect = "[data-qa='country']";
  private readonly stateInput = "[data-qa='state']";
  private readonly cityInput = "[data-qa='city']";
  private readonly zipCodeInput = "[data-qa='zipcode']";
  private readonly mobileNumberInput = "[data-qa='mobile_number']";
  private readonly createAccountButton = "[data-qa='create-account']";
  private readonly accountCreatedMessage = '#form p:first-of-type';
  private readonly maleRadio = '#id_gender1';
  private readonly femaleRadio = '#id_gender2';
  private readonly newsletterCheckbox = '#newsletter';
  private readonly specialOffersCheckbox = '#optin';
  private readonly continueButton = "[data-qa='continue-button']";
  private readonly body = 'body';

  constructor(holder: PageHolder) {
    super(holder);
  }

  async openSignUpForm(): Promise<void> {
    await this.goto(new URL('/login', config.signupBaseUrl).toString());
  }

  async verifySignupFormVisible(): Promise<void> {
    await this.expectToBeVisible(this.nameInput);
    await this.expectToBeVisible(this.emailInput);
    await this.expectToBeVisible(this.signUpButton);
  }

  async fillSignUpDetails(details: SignUpDetails): Promise<void> {
    await this.type(this.nameInput, details.name);
    await this.type(this.emailInput, details.email);
  }

  async submitSignUp(): Promise<void> {
    await this.click(this.signUpButton);
  }

  async verifyAccountInformationPage(): Promise<void> {
    await this.expectToBeVisible(this.accountPasswordInput);
  }

  async fillAccountDetails(details: AccountDetails): Promise<void> {
    await this.click(
      details.title.toLowerCase().startsWith('mr') ? this.maleRadio : this.femaleRadio,
    );
    await this.type(this.accountPasswordInput, details.password);

    const [year, month, day] = details.dateOfBirth.split('-');
    await this.selectDropdownByValue(this.birthDaySelect, day?.replace(/^0/, '') ?? '');
    await this.selectDropdownByValue(this.birthMonthSelect, String(Number(month)));
    await this.selectDropdownByValue(this.birthYearSelect, year ?? '');

    if (details.newsletter) {
      await this.check(this.newsletterCheckbox);
    }
    if (details.specialOffers) {
      await this.check(this.specialOffersCheckbox);
    }
  }

  async fillAddressDetails(details: AddressDetails): Promise<void> {
    await this.type(this.firstNameInput, details.firstName);
    await this.type(this.lastNameInput, details.lastName);
    await this.type(this.companyInput, details.company);
    await this.type(this.addressInput, details.address);
    await this.type(this.address2Input, details.address2);
    await this.selectDropdownByLabel(this.countrySelect, details.country);
    await this.type(this.stateInput, details.state);
    await this.type(this.cityInput, details.city);
    await this.type(this.zipCodeInput, details.zipCode);
    await this.type(this.mobileNumberInput, details.mobileNumber);
  }

  async createAccount(): Promise<void> {
    await this.click(this.createAccountButton);
  }

  async verifyAccountCreated(expectedMessage: string): Promise<void> {
    await this.expectToContainText(this.accountCreatedMessage, expectedMessage);
  }

  async continueToHomePage(): Promise<void> {
    await this.click(this.continueButton);
  }

  async verifyDuplicateEmailError(): Promise<void> {
    await this.expectToContainText(this.body, 'Email Address already exist!');
  }
}

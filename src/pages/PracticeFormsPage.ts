import { BasePage } from '../base/BasePage';
import { config } from '../support/config';
import type { PageHolder } from '../support/page-holder';
import type { PracticeFormsTestData } from '../testData/test-data-fixtures';

/** Page object for the practice site's forms and input-control feature. */
export class PracticeFormsPage extends BasePage {
  private readonly nameInput = '#name';
  private readonly emailInput = '#email';
  private readonly phoneInput = '#phone';
  private readonly addressInput = '#textarea';
  private readonly countrySelect = '#country';
  private readonly colorsSelect = '#colors';
  private readonly animalsSelect = '#animals';
  private readonly datepickerInput = '#datepicker';
  private readonly readonlyDateInput = '#txtDate';
  private readonly calendarDayLinks = '#ui-datepicker-div td a';
  private readonly rangeStartInput = '#start-date';
  private readonly rangeEndInput = '#end-date';
  private readonly submitResult = '#result';
  private readonly phoneMaxLengthAttribute = 'maxlength';
  private readonly radioOptionSelector = (optionId: string): string => `#${optionId}`;
  private readonly weekdayCheckboxSelector = (weekdayId: string): string => `#${weekdayId}`;
  private readonly calendarDayLinkSelector = (day: string): string =>
    `${this.calendarDayLinks}[data-date="${day}"]`;
  private readonly submitButtonName = 'Submit';

  constructor(
    holder: PageHolder,
    private readonly testData: PracticeFormsTestData,
  ) {
    super(holder);
  }

  async navigate(): Promise<void> {
    await this.goto(config.automationPracticeUrl);
  }

  async completeFormWithValidValues(): Promise<void> {
    const data = this.testData.validForm;
    await this.write(this.nameInput, data.name);
    await this.write(this.emailInput, data.email);
    await this.write(this.phoneInput, data.phone);
    await this.write(this.addressInput, data.address);
    await this.check(this.radioOptionSelector(data.gender));

    for (const weekday of data.weekdays) {
      await this.check(this.weekdayCheckboxSelector(weekday));
    }

    await this.selectDropdownByLabel(this.countrySelect, data.country.label);
    await this.selectDropdownByLabels(
      this.colorsSelect,
      data.colors.map(({ label }) => label),
    );
    await this.selectDropdownByLabels(
      this.animalsSelect,
      data.animals.map(({ label }) => label),
    );
    await this.write(this.datepickerInput, data.datepickerText);
    await this.click(this.readonlyDateInput);
    await this.click(this.calendarDayLinkSelector(data.calendarDayToSelect));
    await this.write(this.rangeStartInput, data.dateRange.start);
    await this.write(this.rangeEndInput, data.dateRange.end);
    await this.submitForm();
  }

  async verifyValidFormValues(): Promise<void> {
    const data = this.testData.validForm;
    await this.expectToHaveValue(this.nameInput, data.name);
    await this.expectToHaveValue(this.emailInput, data.email);
    await this.expectToHaveValue(this.phoneInput, data.phone);
    await this.expectToHaveValue(this.addressInput, data.address);
    await this.expectToBeChecked(this.radioOptionSelector(data.gender));

    for (const weekday of data.weekdays) {
      await this.expectToBeChecked(this.weekdayCheckboxSelector(weekday));
    }

    await this.expectToHaveValue(this.countrySelect, data.country.value);
    await this.expectToHaveValues(
      this.colorsSelect,
      data.colors.map(({ value }) => value),
    );
    await this.expectToHaveValues(
      this.animalsSelect,
      data.animals.map(({ value }) => value),
    );
    await this.expectToHaveValue(this.datepickerInput, data.datepickerText);
    await this.expectToBeVisible(this.readonlyDateInput);
    await this.expectToHaveValue(this.rangeStartInput, data.dateRange.start);
    await this.expectToHaveValue(this.rangeEndInput, data.dateRange.end);
    await this.expectToHaveText(this.submitResult, data.dateRange.expectedResult);
  }

  async verifyNameRequiredWhenEmpty(): Promise<void> {
    await this.expectToHaveJSProperty(this.nameInput, 'required', true);
    if (await this.isInputValid(this.nameInput)) {
      throw new Error('Expected the empty required name field to be invalid.');
    }
  }

  async submitReversedDateRange(): Promise<void> {
    const data = this.testData.negativeForm.reversedDateRange;
    await this.write(this.rangeStartInput, data.start);
    await this.write(this.rangeEndInput, data.end);
    await this.submitForm();
  }

  async verifyDateRangeRejected(): Promise<void> {
    await this.expectToHaveText(
      this.submitResult,
      this.testData.negativeForm.reversedDateRange.expectedResult,
    );
  }

  async enterOverlongName(): Promise<void> {
    await this.write(this.nameInput, this.testData.negativeForm.overlongName);
  }

  async verifyNameAndPhoneLengthLimits(): Promise<void> {
    await this.expectToHaveValue(
      this.nameInput,
      this.testData.constraints.expectedNameAfterMaxLength,
    );
    await this.expectToHaveAttribute(
      this.phoneInput,
      this.phoneMaxLengthAttribute,
      this.testData.constraints.phoneMaxLength,
    );
  }

  private async submitForm(): Promise<void> {
    await this.clickButtonByName(this.submitButtonName);
  }
}

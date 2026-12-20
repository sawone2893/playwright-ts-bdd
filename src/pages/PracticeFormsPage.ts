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
    await this.check(this.radioOption(data.gender));

    for (const weekday of data.weekdays) {
      await this.check(this.weekdayCheckbox(weekday));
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
    await this.click(this.calendarDayLinksFor(data.calendarDayToSelect));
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
    await this.expectToBeChecked(this.radioOption(data.gender));

    for (const weekday of data.weekdays) {
      await this.expectToBeChecked(this.weekdayCheckbox(weekday));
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
    const isValid = await this.page
      .locator(this.nameInput)
      .evaluate((element: HTMLInputElement) => element.validity.valid);
    if (isValid) {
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

  private radioOption(optionId: string): string {
    return `#${optionId}`;
  }

  private weekdayCheckbox(weekdayId: string): string {
    return `#${weekdayId}`;
  }

  private calendarDayLinksFor(day: string): string {
    return `${this.calendarDayLinks}[data-date="${day}"]`;
  }

  private async submitForm(): Promise<void> {
    await this.click(this.page.getByRole('button', { name: 'Submit' }).first());
  }
}

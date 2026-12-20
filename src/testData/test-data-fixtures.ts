import fileHandlingTestDataJson from './fileHandling.testdata.json';
import practiceFormsTestDataJson from './practiceForms.testdata.json';

export interface PracticeFormsTestData {
  readonly validForm: {
    readonly name: string;
    readonly email: string;
    readonly phone: string;
    readonly address: string;
    readonly gender: string;
    readonly weekdays: readonly string[];
    readonly country: {
      readonly label: string;
      readonly value: string;
    };
    readonly colors: readonly { readonly label: string; readonly value: string }[];
    readonly animals: readonly { readonly label: string; readonly value: string }[];
    readonly datepickerText: string;
    readonly calendarDayToSelect: string;
    readonly dateRange: {
      readonly start: string;
      readonly end: string;
      readonly expectedResult: string;
    };
  };
  readonly negativeForm: {
    readonly reversedDateRange: {
      readonly start: string;
      readonly end: string;
      readonly expectedResult: string;
    };
    readonly overlongName: string;
  };
  readonly constraints: {
    readonly expectedNameAfterMaxLength: string;
    readonly phoneMaxLength: string;
  };
}

export interface FileHandlingTestData {
  readonly singleUpload: UploadFixture;
  readonly multipleUploads: readonly UploadFixture[];
  readonly downloads: {
    readonly text: DownloadFixture;
    readonly pdf: DownloadFixture;
  };
}

export interface UploadFixture {
  readonly name: string;
  readonly mimeType: string;
  readonly content: string;
}

export interface DownloadFixture {
  readonly input: string;
  readonly filename: string;
  readonly extension: string;
}

export interface TestDataFixtures {
  readonly practiceForms: PracticeFormsTestData;
  readonly fileHandling: FileHandlingTestData;
}

export const practiceFormsTestData: PracticeFormsTestData =
  practiceFormsTestDataJson as PracticeFormsTestData;

export const fileHandlingTestData: FileHandlingTestData =
  fileHandlingTestDataJson as FileHandlingTestData;

export const testDataFixtures: TestDataFixtures = Object.freeze({
  practiceForms: Object.freeze(practiceFormsTestData),
  fileHandling: Object.freeze(fileHandlingTestData),
});

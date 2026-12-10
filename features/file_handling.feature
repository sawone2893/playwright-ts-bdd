@practice @ui @file-handling
Feature: Upload and download files
  As a user of the automation practice site
  I want to select files for upload and generate downloadable files
  So that the file controls behave as expected

  @positive @upload
  Scenario: Select a file using the single-file upload control
    Given the user opens the practice upload controls
    When the user selects the configured single file
    Then the single-file selection should match the configured test data

  @positive @upload
  Scenario: Select multiple files using the multiple-file upload control
    Given the user opens the practice upload controls
    When the user selects the configured multiple files
    Then the multiple-file selection should match the configured test data

  @negative @upload
  Scenario: Upload controls should begin without selected files
    Given the user opens the practice upload controls
    Then both upload controls should be empty and expose the expected multiplicity

  @positive @download
  Scenario: Generate and download text and PDF files
    Given the user opens the linked file-download page
    When the user generates and downloads the configured text file
    Then the downloaded file should match the configured text filename
    When the user generates and downloads the configured PDF file
    Then the downloaded file should match the configured PDF filename

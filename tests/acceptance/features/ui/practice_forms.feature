@practice @ui @forms
Feature: Forms and input controls
  As a user of the automation practice page
  I want to enter text, make selections, choose dates, and submit a date range
  So that the form controls and their validation behave as expected

  Background:
    Given the user opens the practice forms page

  @positive
  Scenario: Complete the form using valid text, choices, and dates
    When the user completes the form with valid text, choices, and dates
    Then all form values and the submitted date range should be retained

  @negative
  Scenario: Keep the required name field invalid when it is empty
    Then the empty name field should fail required-field validation

  @negative
  Scenario: Reject a date range whose end date precedes its start date
    When the user submits a date range ending before its start date
    Then the site should reject the reversed date range

  @positive
  Scenario: Enforce text and phone input length limits
    When the user enters a name longer than the supported limit
    Then the name and phone fields should enforce their maximum lengths

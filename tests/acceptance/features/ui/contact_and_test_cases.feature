@content @ui
Feature: Automation Exercise contact and test case pages

  @tc06 @smoke
  Scenario: A visitor submits the Contact Us form
    Given the visitor opens the Automation Exercise home page
    When the visitor opens the Contact Us page
    Then the Contact Us form should be displayed
    When the visitor submits a valid Contact Us form with an attachment
    Then the Contact Us success confirmation should be displayed
    When the visitor returns to the home page from Contact Us
    Then the Automation Exercise home page should display its introduction

  @tc07
  Scenario: A visitor can open the published test cases page
    Given the visitor opens the Automation Exercise home page
    When the visitor opens the published Test Cases page
    Then the published Test Cases page should be displayed

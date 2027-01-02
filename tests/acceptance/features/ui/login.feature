@auth @regression
Feature: Automation Exercise authentication

  As an Automation Exercise user
  I want to sign in and out with valid credentials
  So that I can securely access my account

  @tc01 @tc02 @tc04 @smoke @positive
  Scenario: A registered user can log in and delete their account
    Given a new Automation Exercise account is registered
    When the user logs out of Automation Exercise
    Then the Automation Exercise login form should be displayed
    When the user logs in with the registered account
    Then the logged-in account name should be displayed
    When the user deletes the registered account
    Then the account deletion confirmation should be displayed

  @tc03 @negative
  Scenario: Login rejects an unknown email and password
    Given the user opens the Automation Exercise login page
    When the user logs in with email "unknown-user@example.invalid" and password "invalid-password"
    Then the Automation Exercise login error should contain "Your email or password is incorrect!"

  @tc05 @negative
  Scenario: Signup rejects an email that is already registered
    Given a new Automation Exercise account is registered
    When the user logs out of Automation Exercise
    And the user tries to sign up again with the registered email
    Then the Automation Exercise signup error should be displayed
    When the user logs in with the registered account
    And the user deletes the registered account
    Then the account deletion confirmation should be displayed

  @ui
  Scenario: Login and signup form controls are visible
    Given the user opens the Automation Exercise login page
    Then the Automation Exercise login form should be displayed
    And the Automation Exercise signup form should be displayed

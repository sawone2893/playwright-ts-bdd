@home @ui
Feature: Automation Exercise home page and footer

  Background:
    Given the visitor opens the Automation Exercise home page

  @tc10
  Scenario: A visitor subscribes from the home page
    When the visitor subscribes from the home page with a unique email address
    Then the home page subscription success confirmation should be displayed

  @tc25
  Scenario: A visitor scrolls up using the arrow button
    When the visitor scrolls down to the home page subscription footer
    Then the home page subscription section should be displayed
    When the visitor clicks the scroll-up arrow
    Then the home page should be scrolled to the top

  @tc26
  Scenario: A visitor scrolls up without the arrow button
    When the visitor scrolls down to the home page subscription footer
    Then the home page subscription section should be displayed
    When the visitor scrolls back to the top without using the arrow
    Then the home page should be scrolled to the top

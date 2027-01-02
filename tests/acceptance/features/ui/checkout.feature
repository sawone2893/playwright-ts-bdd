@checkout @e2e
Feature: Automation Exercise checkout

  As an Automation Exercise shopper
  I want to add products to my cart and complete checkout
  So that I can place an order successfully

  Scenario: Guest checkout prompts the shopper to register or log in
    Given the user opens the Automation Exercise products page
    When the user adds these products to the cart:
      | productName |
      | Blue Top    |
    And the user opens the Automation Exercise cart
    And the user proceeds to checkout
    Then the checkout page should prompt the guest to register or log in
    When the guest continues shopping
    Then the cart should show these item details:
      | productName | price   | quantity | total   |
      | Blue Top    | Rs. 500 | 1        | Rs. 500 |

  @tc15 @tc23 @smoke
  Scenario: A registered shopper places an order
    Given a new Automation Exercise account is registered
    When the user opens the Automation Exercise products page
    And the user adds these products to the cart:
      | productName |
      | Blue Top    |
      | Men Tshirt  |
    And the user opens the Automation Exercise cart
    And the user proceeds to checkout
    Then the delivery and invoice addresses should be displayed
    And the cart should show these item details:
      | productName | price   | quantity | total   |
      | Blue Top    | Rs. 500 | 1        | Rs. 500 |
      | Men Tshirt  | Rs. 400 | 1        | Rs. 400 |
    When the user proceeds to payment
    And the user enters payment details:
      | nameOnCard  | BDD Automation |
      | cardNumber  | 4111111111111111 |
      | cvc         | 123            |
      | expiryMonth | 12             |
      | expiryYear  | 2030           |
    And the user submits the payment
    Then the order confirmation should be displayed
    When the user deletes the registered account
    Then the account deletion confirmation should be displayed

  @tc14
  Scenario: A guest registers during checkout and places an order
    Given the user opens the Automation Exercise products page
    When the user adds these products to the cart:
      | productName |
      | Blue Top    |
    And the user opens the Automation Exercise cart
    And the user proceeds to checkout
    Then the checkout page should prompt the guest to register or log in
    When the guest chooses to register or log in at checkout
    And a new Automation Exercise account is registered
    And the user opens the Automation Exercise cart
    And the user proceeds to checkout
    Then the delivery and invoice addresses should be displayed
    When the user proceeds to payment
    And the user enters payment details:
      | nameOnCard  | BDD Automation       |
      | cardNumber  | 4111111111111111     |
      | cvc         | 123                  |
      | expiryMonth | 12                   |
      | expiryYear  | 2030                 |
    And the user submits the payment
    Then the order confirmation should be displayed
    When the user deletes the registered account
    Then the account deletion confirmation should be displayed

  @tc16
  Scenario: A logged-in user places an order
    Given a new Automation Exercise account is registered
    When the user logs out of Automation Exercise
    And the user opens the Automation Exercise login page
    And the user logs in with the registered account
    And the user opens the Automation Exercise products page
    And the user adds these products to the cart:
      | productName |
      | Blue Top    |
    And the user opens the Automation Exercise cart
    And the user proceeds to checkout
    Then the delivery and invoice addresses should be displayed
    When the user proceeds to payment
    And the user enters payment details:
      | nameOnCard  | BDD Automation       |
      | cardNumber  | 4111111111111111     |
      | cvc         | 123                  |
      | expiryMonth | 12                   |
      | expiryYear  | 2030                 |
    And the user submits the payment
    Then the order confirmation should be displayed
    When the user deletes the registered account
    Then the account deletion confirmation should be displayed

  @tc24
  Scenario: A guest registers during checkout, orders products, and downloads the invoice
    Given the user opens the Automation Exercise products page
    When the user adds these products to the cart:
      | productName |
      | Blue Top    |
    And the user opens the Automation Exercise cart
    And the user proceeds to checkout
    Then the checkout page should prompt the guest to register or log in
    When the guest chooses to register or log in at checkout
    And a new Automation Exercise account is registered
    And the user opens the Automation Exercise cart
    And the user proceeds to checkout
    Then the delivery and invoice addresses should be displayed
    When the user proceeds to payment
    And the user enters payment details:
      | nameOnCard  | BDD Automation       |
      | cardNumber  | 4111111111111111     |
      | cvc         | 123                  |
      | expiryMonth | 12                   |
      | expiryYear  | 2030                 |
    And the user submits the payment
    Then the order confirmation should be displayed
    When the user downloads the order invoice
    And the user deletes the registered account
    Then the account deletion confirmation should be displayed

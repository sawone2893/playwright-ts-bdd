@cart @ui
Feature: Automation Exercise shopping cart

  @tc11
  Scenario: A visitor subscribes from the cart page
    Given the visitor opens the Automation Exercise home page
    When the user opens the Automation Exercise cart
    Then the cart page subscription form should be displayed
    When the visitor subscribes from the cart page with a unique email address
    Then the cart subscription success confirmation should be displayed

  @tc12 @smoke
  Scenario: A visitor adds multiple products and verifies cart totals
    Given the user opens the Automation Exercise products page
    When the user adds these products to the cart:
      | productName |
      | Blue Top    |
      | Men Tshirt  |
    And the user opens the Automation Exercise cart
    Then the cart should show these item details:
      | productName | price   | quantity | total   |
      | Blue Top    | Rs. 500 | 1        | Rs. 500 |
      | Men Tshirt  | Rs. 400 | 1        | Rs. 400 |

  @tc13
  Scenario: A visitor adds a product with a custom quantity
    Given the visitor opens the Automation Exercise home page
    When the visitor opens the first product details from the home page
    And the visitor adds the current product to cart with quantity "4"
    And the user opens the Automation Exercise cart
    Then the cart should show "Blue Top" with quantity "4"

  @tc17
  Scenario: A visitor removes a product from the cart
    Given the user opens the Automation Exercise products page
    When the user adds these products to the cart:
      | productName |
      | Blue Top    |
    And the user opens the Automation Exercise cart
    And the visitor removes "Blue Top" from the cart
    Then the cart should not contain "Blue Top"

  @tc20
  Scenario: Cart items remain after a visitor logs in
    Given a new Automation Exercise account is registered
    When the user logs out of Automation Exercise
    And the user opens the Automation Exercise products page
    And the visitor searches for product "Blue Top"
    And the visitor adds product "Blue Top" from the search results to the cart
    And the user opens the Automation Exercise cart
    Then the cart should contain "Blue Top"
    When the user opens the Automation Exercise login page
    And the user logs in with the registered account
    And the user opens the Automation Exercise cart
    Then the cart should contain "Blue Top"
    When the user deletes the registered account
    Then the account deletion confirmation should be displayed

  @tc22
  Scenario: A visitor adds a recommended product to the cart
    Given the visitor opens the Automation Exercise home page
    When the visitor adds recommended product "Blue Top" to the cart
    And the user opens the Automation Exercise cart
    Then the cart should contain "Blue Top"

@products @ui
Feature: Automation Exercise product discovery

  @tc08 @smoke
  Scenario: A visitor views all products and the first product details
    Given the user opens the Automation Exercise products page
    Then the All Products page and product list should be displayed
    When the visitor opens the first product details
    Then the first product details should include its name, category, price, availability, condition, and brand

  @tc09
  Scenario: A visitor searches for products
    Given the user opens the Automation Exercise products page
    When the visitor searches for product "Top"
    Then the searched products should include "Top"

  @tc18
  Scenario: A visitor browses product categories
    Given the user opens the Automation Exercise products page
    When the visitor opens the Women Dress category
    Then the category page should show "Women - Dress Products"
    When the visitor opens the Men Tshirts category
    Then the category page should show "Men - Tshirts Products"

  @tc19
  Scenario: A visitor browses products by multiple brands
    Given the user opens the Automation Exercise products page
    When the visitor opens brand "Polo"
    Then the brand page should show products for "Polo"
    When the visitor opens brand "Madame"
    Then the brand page should show products for "Madame"

  @tc21
  Scenario: A visitor submits a product review
    Given the user opens the Automation Exercise products page
    When the visitor opens the first product details
    Then the product review form should be displayed
    When the visitor submits a valid product review
    Then the product review success confirmation should be displayed

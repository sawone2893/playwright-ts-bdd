Feature: User Sign-Up and Registration Flow

  As a new user
  I want to create an account by providing my personal details
  So that I can access the platform's features and services

  Background:
    Given the user clicks on the sign-up link

  @smoke
  Scenario Outline: Successful user registration with valid details
    When the new user fills in the sign-up form with:
      | name  | <name>  |
      | email | <email> |
    And user click on the "Sign Up" button
    Then the user navigate to the sign-up page
    When the user fills in the account information with:
      | title                                  | <title>        |
      | password                              | <password>     |
      | Date of Birth                         | <dateOfBirth>  |
      | Sign up for our newsletter            | <newsletter>   |
      | Receive special offers from our partners | <specialOffers> |
    And the user fills in the address information with:
      | firstName    | <firstName>    |
      | lastName     | <lastName>     |
      | company      | <company>      |
      | address      | <address>      |
      | address2     | <address2>     |
      | country      | <country>      |
      | state        | <state>        |
      | city         | <city>         |
      | zipCode      | <zipCode>      |
      | mobileNumber | <mobileNumber> |
    And the user clicks on the "CreateAccount" button
    Then the user should see confirmation message "Congratulations! Your new account has been successfully created!"

    Examples:
      | name  | email                      | title | password     | dateOfBirth | newsletter | specialOffers | firstName | lastName | company       | address            | address2      | country       | state      | city      | zipCode | mobileNumber |
      | Jane  | jane.smith@example.com     | Mrs.  | secretpass1  | 1990-01-01  | true       | false         | Jane      | Smith    | Example Inc.  | 123 Main Street    | Suite 10      | United States | California | Anytown   | 12345   | 555-5678     |
      | Alex  | alex.johnson@example.com   | Mr.   | secretpass2  | 1988-05-15  | false      | true          | Alex      | Johnson  | Sample Corp.  | 456 Oak Avenue     | Apartment 2   | United States | New York   | Albany    | 12207   | 555-9876     |
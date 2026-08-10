Feature: Navigation
  As a logged-in user, I can move between all sections of the app via the
  sidebar, and the app protects routes that require authentication.

  Scenario Outline: Sidebar links route to the correct page
    Given I am logged in as a new user
    When I click the "<link>" sidebar link
    Then the page heading should be "<heading>"
    And the URL should end with "<path>"

    Examples:
      | link       | heading    | path        |
      | Expenses   | Expenses   | /expenses   |
      | Income     | Income     | /income     |
      | Budgets    | Budgets    | /budgets    |
      | Categories | Categories | /categories |
      | Reports    | Reports    | /reports    |
      | Settings   | Settings   | /settings   |
      | Dashboard  | Dashboard  | /           |

  Scenario: The active sidebar link is highlighted
    Given I am logged in as a new user
    When I click the "Categories" sidebar link
    Then the "Categories" sidebar link should be highlighted as active
    And the "Dashboard" sidebar link should not be highlighted as active

  Scenario: An unauthenticated visitor hitting a protected route directly is redirected to login
    When a guest visits the "/budgets" page directly
    Then the URL should end with "/login"

  Scenario: Browser back navigation preserves the authenticated session
    Given I am logged in as a new user
    And I am on the "Expenses" page
    When I navigate to the "Categories" page
    And I go back in the browser
    Then the page heading should be "Expenses"
    And I should not be redirected to the login page

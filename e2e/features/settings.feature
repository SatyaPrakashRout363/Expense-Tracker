Feature: Settings
  As a logged-in user, I can see my account email and toggle dark mode,
  with my theme preference persisted across reloads.

  Scenario: The account email matches the logged-in user
    Given I am logged in as a new user
    When I navigate to the "Settings" page
    Then the account email shown should match my login email

  Scenario: Toggling dark mode enables the dark theme
    Given I am logged in as a new user
    And I am on the "Settings" page
    When I toggle dark mode
    Then the app should be in dark mode
    And the theme preference should be saved as "dark"

  Scenario: The dark mode preference persists across a page reload
    Given I am logged in as a new user
    And I am on the "Settings" page
    And I toggle dark mode
    When I reload the page
    Then the app should be in dark mode

  Scenario: Toggling dark mode again restores the light theme
    Given I am logged in as a new user
    And I am on the "Settings" page
    And I toggle dark mode
    When I toggle dark mode
    Then the app should be in light mode
    And the theme preference should be saved as "light"

Feature: Authentication
  As a visitor, I can register, log in, and log out of the Expense Tracker,
  and protected pages are only reachable while authenticated.

  Scenario: Registering a brand new account succeeds and logs the user in
    Given I am on the register page
    When I register with a new, unique email and a valid password
    Then I should land on the dashboard

  Scenario: Registering with an already-used email is rejected
    Given a user account already exists
    And I am on the register page
    When I register using that same email address
    Then I should see the text "already exists"
    And I should still be on the register page

  Scenario: Registering with a too-short password is blocked client-side
    Given I am on the register page
    When I try to register with a password shorter than 6 characters
    Then the registration should not be submitted
    And I should still be on the register page

  Scenario: Logging in with valid credentials succeeds
    Given a user account already exists
    And I am on the login page
    When I log in with that account's credentials
    Then I should land on the dashboard

  Scenario: Logging in with an incorrect password fails
    Given a user account already exists
    And I am on the login page
    When I log in with that account's email and a wrong password
    Then I should see the text "Invalid email or password"
    And I should still be on the login page

  Scenario: Logging in with an unregistered email fails
    Given I am on the login page
    When I log in with an email that has never been registered
    Then I should see the text "Invalid email or password"

  Scenario: Logging out clears the session and returns to the login page
    Given I am logged in as a new user
    When I log out
    Then the URL should end with "/login"
    And the browser session should have no auth token

  Scenario: An unauthenticated visitor is redirected away from a protected page
    When a guest visits the "/expenses" page directly
    Then the URL should end with "/login"

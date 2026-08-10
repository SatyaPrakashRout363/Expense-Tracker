Feature: Categories
  As a logged-in user, I have a default set of categories to start with,
  and I can add, edit, and delete my own categories.

  Scenario: A new user starts with the default set of categories
    Given I am logged in as a new user
    When I navigate to the "Categories" page
    Then I should see the text "Food"
    And I should see the text "Transport"
    And I should see the text "Housing"
    And I should see the text "Other"

  Scenario: Adding a category with a custom name and icon shows it in the list
    Given I am logged in as a new user
    And I am on the "Categories" page
    When I add a category named "Pets" with icon "🐾"
    Then I should see the text "Pets"
    And I should see the text "Category added"

  Scenario: Adding a category with a name that already exists is rejected
    Given I am logged in as a new user
    And I am on the "Categories" page
    When I add a category named "Food" with icon "🍕"
    Then I should see the text "already exists"

  Scenario: Editing a category updates its name
    Given I am logged in as a new user
    And I am on the "Categories" page
    When I add a category named "Subscriptions" with icon "📺"
    And I edit the "Subscriptions" category to be named "Streaming"
    Then I should see the text "Streaming"
    And I should not see the text "Subscriptions"

  Scenario: Deleting a category removes it from the list
    Given I am logged in as a new user
    And I am on the "Categories" page
    When I add a category named "Temporary" with icon "🗑️"
    And I delete the "Temporary" category and confirm
    Then I should not see the text "Temporary"

  Scenario: Deleting a category reassigns its expenses to Uncategorized
    Given I am logged in as a new user
    And I have an existing expense described "Vet visit" with amount "80.00" in the "Health" category
    When I delete the "Health" category and confirm
    And I navigate to the "Expenses" page
    Then the "Vet visit" expense row should show "Uncategorized"

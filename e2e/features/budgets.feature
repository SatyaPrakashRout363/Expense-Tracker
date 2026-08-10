Feature: Budgets
  As a logged-in user, I can set a monthly budget per category and see
  my spending progress against it.

  Scenario: A category with no budget set shows a helpful message
    Given I am logged in as a new user
    When I navigate to the "Budgets" page
    Then the "Food" budget card should show "No budget set for this month"

  Scenario: Setting a budget for a category shows its progress
    Given I am logged in as a new user
    And I have an existing expense described "Weekly groceries" with amount "40.00" in the "Food" category
    And I am on the "Budgets" page
    When I set the "Food" budget to "200"
    Then the "Food" budget card should show "$40.00 spent"
    And the "Food" budget card should show "$200.00 budget"
    And I should see the text "Budget saved"

  Scenario: Updating an existing budget changes the displayed amount
    Given I am logged in as a new user
    And I am on the "Budgets" page
    And I set the "Food" budget to "100"
    When I set the "Food" budget to "150"
    Then the "Food" budget card should show "$150.00 budget"

  Scenario: A category over its budget is flagged
    Given I am logged in as a new user
    And I have an existing expense described "Big splurge" with amount "300.00" in the "Food" category
    And I am on the "Budgets" page
    When I set the "Food" budget to "100"
    Then the "Food" budget card should show "Over budget"

  Scenario: Switching the month selector loads that month's budgets
    Given I am logged in as a new user
    And I am on the "Budgets" page
    And I set the "Food" budget to "100"
    When I switch the budget month to a different month
    Then the "Food" budget card should show "No budget set for this month"

  Scenario: Saving a blank budget amount shows a validation error
    Given I am logged in as a new user
    And I am on the "Budgets" page
    When I try to save the "Food" budget without entering an amount
    Then I should see the text "Enter a valid budget amount"

Feature: Expenses
  As a logged-in user, I can record, edit, filter, delete, and export my
  expenses, with basic client-side validation on the entry form.

  Scenario: Adding a new expense appears in the expense list
    Given I am logged in as a new user
    When I add an expense with description "Groceries", amount "45.50", and category "Food"
    Then the expenses table should contain a row for "Groceries"
    And I should see the text "Expense added"

  Scenario: An amount below the minimum blocks submission
    Given I am logged in as a new user
    When I open the add expense form
    And I fill the expense form with amount "0" and description "Bad amount"
    And I submit the expense form
    Then the expense form should not be submitted due to an invalid amount
    And I should still see the add expense form

  Scenario: A missing date blocks submission
    Given I am logged in as a new user
    When I open the add expense form
    And I fill the expense form with amount "10" and description "No date" and clear the date
    And I submit the expense form
    Then the expense form should not be submitted due to a missing date
    And I should still see the add expense form

  Scenario: Editing an expense updates its details
    Given I am logged in as a new user
    And I have an existing expense described "Old Description" with amount "30.00"
    When I edit the "Old Description" expense to have description "New Description" and amount "60.00"
    Then the expenses table should contain a row for "New Description"
    And I should see the text "Expense updated"

  Scenario: Deleting an expense and confirming removes it
    Given I am logged in as a new user
    And I have an existing expense described "Coffee run" with amount "5.00"
    When I delete the "Coffee run" expense and confirm
    Then the expenses table should not contain a row for "Coffee run"

  Scenario: Cancelling a delete confirmation keeps the expense
    Given I am logged in as a new user
    And I have an existing expense described "Keep me" with amount "8.00"
    When I delete the "Keep me" expense and cancel
    Then the expenses table should contain a row for "Keep me"

  Scenario: Filtering by search text narrows the expense list
    Given I am logged in as a new user
    And I have an existing expense described "Grocery shopping" with amount "40.00"
    And I have an existing expense described "Movie night" with amount "20.00"
    When I search expenses for "Movie"
    Then the expenses table should contain a row for "Movie night"
    And the expenses table should not contain a row for "Grocery shopping"

  Scenario: Filtering by category narrows the expense list
    Given I am logged in as a new user
    And I have an existing expense described "Bus ticket" with amount "3.00" in the "Transport" category
    And I have an existing expense described "Lunch" with amount "12.00" in the "Food" category
    When I filter expenses by the "Transport" category
    Then the expenses table should contain a row for "Bus ticket"
    And the expenses table should not contain a row for "Lunch"

  Scenario: Filtering by date range narrows the expense list
    Given I am logged in as a new user
    And I have an existing expense described "Old purchase" dated 10 days ago
    And I have an existing expense described "Recent purchase" dated today
    When I filter expenses from today's date
    Then the expenses table should contain a row for "Recent purchase"
    And the expenses table should not contain a row for "Old purchase"

  Scenario: Creating a recurring expense shows a repeat indicator
    Given I am logged in as a new user
    When I add a recurring expense with description "Gym membership", amount "25.00", and the "Monthly" interval
    Then the "Gym membership" expense row should show a recurring indicator

  Scenario: Exporting expenses triggers a CSV download
    Given I am logged in as a new user
    And I have an existing expense described "Export me" with amount "15.00"
    When I export the expenses as CSV
    Then a CSV file should be downloaded

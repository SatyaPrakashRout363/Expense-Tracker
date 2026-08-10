Feature: Income
  As a logged-in user, I can record, edit, and delete income entries, and
  see my total income update as I do.

  Scenario: A new user with no income sees an empty state
    Given I am logged in as a new user
    When I navigate to the "Income" page
    Then I should see the text "No income recorded yet."

  Scenario: Adding an income entry appears in the table and updates the total
    Given I am logged in as a new user
    When I add an income entry with source "Salary", amount "2500.00", and no notes
    Then the income table should contain a row for "Salary"
    And I should see the text "Total: $2500.00"
    And I should see the text "Income added"

  Scenario: The total recalculates after adding a second entry
    Given I am logged in as a new user
    And I have an existing income entry "Salary" with amount "2500.00"
    When I add an income entry with source "Freelance", amount "500.00", and no notes
    Then I should see the text "Total: $3000.00"

  Scenario: Editing an income entry updates its amount
    Given I am logged in as a new user
    And I have an existing income entry "Salary" with amount "2500.00"
    When I edit the "Salary" income entry to have amount "2750.00"
    Then I should see the text "Total: $2750.00"
    And I should see the text "Income updated"

  Scenario: Deleting an income entry removes it and updates the total
    Given I am logged in as a new user
    And I have an existing income entry "Bonus" with amount "300.00"
    When I delete the "Bonus" income entry and confirm
    Then the income table should not contain a row for "Bonus"
    And I should see the text "No income recorded yet."

  Scenario: Submitting the income form with a blank source is blocked client-side
    Given I am logged in as a new user
    When I open the add income form
    And I fill the income form with amount "50.00" and today's date but leave the source blank
    And I submit the income form
    Then the income form should not be submitted due to a missing source

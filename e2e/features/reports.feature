Feature: Reports
  As a logged-in user, I can review a monthly summary of my spending and
  income, filter anomaly alerts by severity, and change the trend range.

  Scenario: Report stats reflect this month's income and expenses
    Given I am logged in as a new user
    And I have logged an expense of "80.00" in the "Food" category this month
    And I have logged income of "1000.00" this month
    When I navigate to the "Reports" page
    Then the reports "Spent" stat should show "$80.00"
    And the reports "Income" stat should show "$1000.00"
    And the reports "Net" stat should show "$920.00"

  Scenario: The top category stat shows the highest-spending category
    Given I am logged in as a new user
    And I have logged an expense of "20.00" in the "Food" category this month
    And I have logged an expense of "150.00" in the "Housing" category this month
    When I navigate to the "Reports" page
    Then the reports "Top category" stat should show "Housing"

  Scenario: Changing the month selector loads a different month's data
    Given I am logged in as a new user
    And I have logged an expense of "80.00" in the "Food" category this month
    And I am on the "Reports" page
    When I switch the reports month to a different month
    Then the reports "Spent" stat should show "$0.00"

  Scenario: A user with no anomalies sees the empty state
    Given I am logged in as a new user
    When I navigate to the "Reports" page
    Then I should see the text "No anomalies found for selected filter."

  Scenario: The severity filter offers all severity levels
    Given I am logged in as a new user
    And I am on the "Reports" page
    Then the severity filter should offer "Low", "Medium", "High", and "Critical" options

  Scenario: Changing the trend range keeps the reports page functional
    Given I am logged in as a new user
    And I am on the "Reports" page
    When I set the trend range to "Last 12 months"
    Then the page heading should be "Reports"

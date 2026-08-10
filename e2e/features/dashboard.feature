Feature: Dashboard
  As a logged-in user, I can see a summary of my current month's finances
  and smart spending insights as soon as I land on the dashboard.

  Scenario: A brand new user sees a zeroed-out dashboard
    Given I am logged in as a new user
    Then the "Spent this month" card should show "$0.00"
    And the "Income this month" card should show "$0.00"
    And the "Net balance" card should show "$0.00"

  Scenario: Dashboard cards reflect this month's income and expenses
    Given I am logged in as a new user
    And I have logged an expense of "120.00" in the "Food" category this month
    And I have logged income of "2000.00" this month
    When I navigate to the "Dashboard" page
    Then the "Spent this month" card should show "$120.00"
    And the "Income this month" card should show "$2000.00"
    And the "Net balance" card should show "$1880.00"

  Scenario: Net balance is shown as negative when expenses exceed income
    Given I am logged in as a new user
    And I have logged an expense of "500.00" in the "Food" category this month
    And I have logged income of "100.00" this month
    When I navigate to the "Dashboard" page
    Then the "Net balance" card should show "-$400.00"

  Scenario: The top category card shows the highest-spending category
    Given I am logged in as a new user
    And I have logged an expense of "50.00" in the "Food" category this month
    And I have logged an expense of "300.00" in the "Transport" category this month
    When I navigate to the "Dashboard" page
    Then the "Top category" card should show "Transport"

  Scenario: The insights panel summarizes forecast, recurring charges, and anomalies
    Given I am logged in as a new user
    And I have logged an expense of "75.00" in the "Food" category this month
    When I navigate to the "Dashboard" page
    Then I should see the text "Smart Spending Insights"
    And I should see the text "Forecast this month"
    And I should see the text "Recurring charges detected"
    And I should see the text "Anomalies"

  Scenario: The recent transactions table lists the latest entries
    Given I am logged in as a new user
    And I have logged an expense of "10.00" in the "Food" category this month
    And I have logged an expense of "20.00" in the "Transport" category this month
    When I navigate to the "Dashboard" page
    Then the recent transactions table should show at least 2 rows
